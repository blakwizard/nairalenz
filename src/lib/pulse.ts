import { statement1 } from "@/data/statement1";
import { statements, type StatementId } from "@/data/statements";
import type { Row } from "@/data/types";
import type { Session } from "./session";

/**
 * Turns the statement + the user's answers into everything the Money Pulse shows.
 * Nothing is typed in: every number on the page comes from here.
 */

const naira0 = (n: number) => "₦" + n.toLocaleString("en-NG");

export type Period = "all" | "Sep" | "Oct" | "Nov" | "Dec" | "Jan";
export const UNCLEAR = "Unclear";

/** Category colours: only the six biggest get a hue, the rest are grey. */
export const catColor: Record<string, string> = {
  "Savings & thrift": "var(--cat-savings)",
  Groceries: "var(--cat-groceries)",
  Rent: "var(--cat-rent)",
  "Food delivery": "var(--cat-food-delivery)",
  "Cash withdrawals (POS)": "var(--cat-cash-withdrawals)",
  "Family support": "var(--cat-family-support)",
};

const tagToCategory: Record<string, string> = {
  Food: "Food delivery",
  Savings: "Savings & thrift",
  "Savings/Thrift": "Savings & thrift",
  "Cash (POS)": "Cash withdrawals (POS)",
};

const answerToCategory: Record<string, string> = {
  Rent: "Rent",
  "Family support": "Family support",
  "Savings/Thrift": "Savings & thrift",
  "Side hustle": "Side hustle",
  "Something else…": "Other",
};

type Kind = { type: "in" | "out"; category: string } | { type: "leftout"; reason: "self" | "passon" | "reversed" | "manual" };

export const rowKey = (r: Row) => `${r.date}|${r.narration}|${r.balance}`;

function personOf(r: Row): string | null {
  const n = r.narration;
  if (/CHIDI EZE/.test(n)) return "chidi";
  if (/BOLANLE/.test(n)) return "bolanle";
  if (/FOLASADE/.test(n)) return "mummy";
  if (/EMEKA CHUKWUDI|SAMUEL ADEWALE/.test(n)) return "emeka";
  if (/KEMI ADEYINKA|IBUKUN OLA/.test(n)) return "kemi";
  if (/NGOZI CHIAMAKA/.test(n)) return "ngozi";
  return null;
}

export function classify(r: Row, s: Session): Kind {
  const dir = r.credit > 0 ? "in" : "out";
  const o = s.overrides?.rows?.[rowKey(r)] ?? s.overrides?.names?.[r.name];
  if (o === "__leftout") return { type: "leftout", reason: "manual" };
  if (o) return { type: dir, category: o };
  if (r.tag === "Reversed") return { type: "leftout", reason: "reversed" };
  if (r.tag === "Own account" || r.tag === "Self-transfer") {
    if (s.self === "mine") return { type: "leftout", reason: "self" };
    if (s.self === "someone") return { type: "out", category: "Transfers to people" };
    return { type: "out", category: UNCLEAR };
  }
  const p = personOf(r);
  if (p) {
    const a = s.answers[p];
    if (!a || a === "skip") return { type: dir, category: UNCLEAR };
    if (p === "emeka")
      return a.startsWith("Yes")
        ? { type: "leftout", reason: "passon" }
        : { type: dir, category: dir === "in" ? "Other income" : "Transfers to people" };
    if (p === "kemi") return { type: "in", category: a === "Side hustle income" ? "Side income" : "Other income" };
    if (p === "ngozi") return { type: "out", category: a === "Gift" ? "Gifts" : (answerToCategory[a] ?? "Other") };
    return { type: "out", category: answerToCategory[a] ?? "Other" };
  }
  if (r.tag === "Salary") return { type: "in", category: "Salary" };
  if (r.tag === "Side hustle") return { type: "in", category: "Side income" };
  return { type: dir, category: tagToCategory[r.tag] ?? r.tag };
}

const month = (r: Row) => r.date.slice(3, 6);

export function buildPulse(s: Session, period: Period, stmt: StatementId = 1) {
  const all = statements[stmt].rows;
  const rows = all.filter((r) => period === "all" || month(r) === period);
  const months = period === "all" ? (stmt === 1 ? 3 : 2) : 1;

  const out = new Map<string, number>();
  const inc = new Map<string, number>();
  const leftOut = { self: 0, selfN: 0, passon: 0, reversed: 0, manual: 0, manualN: 0 };
  const add = (m: Map<string, number>, k: string, v: number) => m.set(k, (m.get(k) ?? 0) + v);

  for (const r of rows) {
    const k = classify(r, s);
    if (k.type === "leftout") {
      if (k.reason === "self") {
        leftOut.self += r.debit;
        if (r.debit) leftOut.selfN++;
      } else if (k.reason === "passon") leftOut.passon += r.debit; // count the money once (the outgoing leg)
      else if (k.reason === "manual") {
        leftOut.manual += r.debit || r.credit;
        leftOut.manualN++;
      } else leftOut.reversed += r.debit;
    } else if (k.type === "in") add(inc, k.category, r.credit);
    else add(out, k.category, r.debit);
  }

  const sum = (m: Map<string, number>) => [...m.values()].reduce((a, b) => a + b, 0);
  const moneyOut = sum(out);
  const moneyIn = sum(inc);
  const unclearOut = out.get(UNCLEAR) ?? 0;
  const unclearIn = inc.get(UNCLEAR) ?? 0;
  const unclear = unclearOut + unclearIn;

  const categories = [...out.entries()]
    .map(([name, value]) => ({ name, value, share: moneyOut ? value / moneyOut : 0 }))
    .sort((a, b) => (a.name === UNCLEAR ? -1 : b.name === UNCLEAR ? 1 : b.value - a.value));

  // Small charges, grouped the way people recognise them
  const charges = rows.filter((r) => r.tag === "Bank charges");
  const group = (re: RegExp) => charges.filter((r) => re.test(r.narration));
  const chargeGroups = [
    { key: "pos", label: "POS withdrawal charges", rows: group(/POS WDL CHARGE/), each: 100 },
    { key: "sms", label: "SMS alerts", rows: group(/SMS ALERT/) },
    { key: "stamp", label: "Stamp duty", rows: group(/STAMP DUTY/), each: 50 },
    { key: "nip", label: "Transfer charges + VAT", rows: group(/NIP CHARGE/), each: 26.88 },
    { key: "maint", label: "Account maintenance", rows: group(/MAINTENANCE/) },
  ]
    .map((g) => ({ ...g, total: g.rows.reduce((a, r) => a + r.debit, 0) }))
    .filter((g) => g.rows.length);
  const chargesTotal = charges.reduce((a, r) => a + r.debit, 0);

  // People you send money to
  const personTotal = (re: RegExp) => rows.filter((r) => re.test(r.narration) && r.debit).reduce((a, r) => a + r.debit, 0);
  const label = (id: string, fallback: string) => {
    const a = s.answers[id];
    if (!a || a === "skip") return null;
    return a === "Savings/Thrift" ? "Thrift" : a === "Something else…" ? "Other" : a ?? fallback;
  };
  const people = [
    { id: "chidi", initials: "CE", tone: "pending" as const, name: "Chidi Eze Nwankwo", label: label("chidi", ""), freq: "every 3rd", total: personTotal(/CHIDI EZE/) },
    { id: "bolanle", initials: "BI", tone: "info" as const, name: "Bolanle Idowu", label: label("bolanle", ""), freq: "every week", total: personTotal(/BOLANLE/) },
    {
      id: "mummy",
      initials: "FA",
      tone: "success" as const,
      name: "Folasade Adeleke",
      label: label("mummy", ""),
      // Call out a month that was above her usual ₦30,000
      freq: (() => {
        const big = rows.find((r) => /FOLASADE/.test(r.narration) && r.debit > 30000);
        return big && period === "all" ? `${naira0(big.debit)} in ${big.date.slice(3, 6)}` : "monthly";
      })(),
      total: personTotal(/FOLASADE/),
    },
    { id: "ngozi", initials: "NO", tone: "warning" as const, name: "Ngozi Chiamaka Okeke", label: label("ngozi", ""), freq: "new this time", total: personTotal(/NGOZI CHIAMAKA/) },
    {
      id: "kunle",
      initials: "KB",
      tone: "neutral" as const,
      name: "Kunle Bakare",
      label: "Gift",
      freq: "once",
      total: rows.filter((r) => /KUNLE BAKARE/.test(r.narration) && r.tag === "Gifts").reduce((a, r) => a + r.debit, 0),
    },
  ].filter((p) => p.total > 0);

  const fixed = ["Rent", "Savings & thrift", "Family support"].reduce((a, c) => a + (out.get(c) ?? 0), 0);
  const fixedPeople = people.filter((p) => p.id !== "kunle" && p.label).reduce((a, p) => a + p.total, 0);

  const salary = inc.get("Salary") ?? 0;
  const sideIncome = inc.get("Side income") ?? 0;

  return {
    rows,
    months,
    moneyIn,
    moneyOut,
    knownOut: moneyOut - unclearOut,
    knownIn: moneyIn - unclearIn,
    leftOver: moneyIn - moneyOut,
    unclear,
    unclearIn,
    unclearOut,
    salary,
    sideIncome,
    categories,
    charges: { groups: chargeGroups, total: chargesTotal, count: charges.length },
    people,
    leftOut: { ...leftOut, total: leftOut.self + leftOut.passon + leftOut.reversed + leftOut.manual },
    fixed,
    fixedPeople,
  };
}

/** Running balance by day for the payday curve. */
export function curve(period: Period, stmt: StatementId = 1) {
  const statement1 = statements[stmt].rows;
  const rows = statement1.filter((r) => period === "all" || month(r) === period);
  const toDate = (d: string) => new Date(d.replace(/-/g, " "));
  const first = statement1[0];
  const opening = first.balance + first.debit - first.credit;
  const prevIdx = statement1.indexOf(rows[0]) - 1;
  const start = prevIdx >= 0 ? statement1[prevIdx].balance : opening;
  const points = [{ t: toDate(rows[0].date).getTime() - 1, b: start }, ...rows.map((r) => ({ t: toDate(r.date).getTime(), b: r.balance }))];
  const paydays = rows.filter((r) => r.tag === "Salary").map((r) => ({ t: toDate(r.date).getTime(), date: r.date }));
  const low = rows.reduce((m, r) => (r.balance < m.balance ? r : m), rows[0]);
  const next = rows[rows.indexOf(low) + 1];
  const lowT = toDate(low.date).getTime();
  // Marker sits in the middle of the lowest stretch, as in the design
  const mid = next ? (lowT + toDate(next.date).getTime()) / 2 : lowT;
  return { points, paydays, low: { t: mid, b: low.balance, date: low.date } };
}

/** All outgoing rows in a category for a period, newest first — for the drill-down. */
export function rowsIn(category: string, s: Session, period: Period, stmt: StatementId = 1) {
  return statements[stmt].rows
    .filter((r) => (period === "all" || month(r) === period) && r.debit > 0)
    .filter((r) => {
      const k = classify(r, s);
      return k.type === "out" && k.category === category;
    })
    .reverse();
}

export const monthOf = month;
