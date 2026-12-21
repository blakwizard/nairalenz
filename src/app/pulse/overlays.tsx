"use client";

import {
  AlertCircleIcon,
  ArrowDown01Icon,
  ArrowUp01Icon,
  ArrowLeft02Icon,
  Calendar03Icon,
  Cancel01Icon,
  CheckmarkCircle02Icon,
  Download04Icon,
  HelpCircleIcon,
  Message01Icon,
  RefreshIcon,
  Shield01Icon,
  Tick02Icon,
  WhatsappIcon,
} from "@hugeicons/core-free-icons";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { naira } from "@/components/flow";
import { Button, Icon } from "@/components/ui";
import { statements } from "@/data/statements";
import type { Row } from "@/data/types";
import { buildPulse, catColor, classify, monthOf, rowKey, rowsIn, UNCLEAR, type Period } from "@/lib/pulse";
import { setSession, useSession } from "@/lib/session";

/* ---------- Shells ---------- */

function useEsc(onClose: () => void) {
  useEffect(() => {
    const f = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, [onClose]);
}

const DRAWER = [0.32, 0.72, 0, 1] as const;
const EASE_OUT = [0.23, 1, 0.32, 1] as const;

export function Sheet({ onClose, children, label, enter = true }: { onClose: () => void; children: ReactNode; label: string; enter?: boolean }) {
  useEsc(onClose);
  const reduce = useReducedMotion();
  const off = reduce ? 0 : 40;
  return (
    <motion.div
      className="fixed inset-0 z-50 bg-black/30 backdrop-blur-[3px]"
      onClick={onClose}
      initial={enter ? { opacity: 0 } : false}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2, ease: EASE_OUT }}
    >
      <motion.aside
        role="dialog"
        aria-label={label}
        onClick={(e) => e.stopPropagation()}
        initial={enter ? { x: off, opacity: 0 } : false}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: off, opacity: 0 }}
        transition={{ duration: 0.32, ease: DRAWER }}
        className="absolute top-2.5 right-2.5 bottom-2.5 flex w-[calc(100%-20px)] max-w-[520px] flex-col overflow-hidden rounded-[20px] bg-elevated shadow-[0_12px_32px_rgba(0,0,0,.12)]"
      >
        {children}
      </motion.aside>
    </motion.div>
  );
}

export function Modal({
  onClose,
  children,
  label,
  width = 580,
}: {
  onClose: () => void;
  children: ReactNode;
  label: string;
  width?: number;
}) {
  useEsc(onClose);
  const reduce = useReducedMotion();
  return (
    <motion.div
      className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-black/30 p-3 backdrop-blur-[3px] sm:p-6"
      onClick={onClose}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2, ease: EASE_OUT }}
    >
      <motion.div
        role="dialog"
        aria-label={label}
        onClick={(e) => e.stopPropagation()}
        initial={{ opacity: 0, scale: reduce ? 1 : 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: reduce ? 1 : 0.96 }}
        transition={{ duration: 0.22, ease: EASE_OUT }}
        className="w-full rounded-[24px] bg-elevated p-6 shadow-[0_16px_40px_rgba(0,0,0,.16)] sm:rounded-[28px] sm:p-10"
        style={{ maxWidth: width }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

const CloseBtn = ({ onClick }: { onClick: () => void }) => (
  <button onClick={onClick} aria-label="Close" className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg bg-subtle hover:bg-hairline">
    <Icon icon={Cancel01Icon} size={18} className="text-fg" />
  </button>
);

/* ---------- Drill-down (8a → 8b) ---------- */

const monthName: Record<string, string> = { Sep: "September", Oct: "October", Nov: "November", Dec: "December", Jan: "January" };
const day = (d: string) => `${d.slice(0, 2).replace(/^0/, "")} ${d.slice(3, 6)}`;
const periodLabel = (p: Period, stmt: 1 | 2 = 1) =>
  p === "all" ? (stmt === 1 ? "Sep – Nov 2026" : "Dec 2026 – Jan 2027") : `${monthName[p]} ${p === "Jan" ? 2027 : 2026}`;

export function DrillDown({
  category,
  period,
  onClose,
  categories = [],
  onNavigate,
  stmt = 1,
}: {
  stmt?: 1 | 2;
  category: string;
  period: Period;
  onClose: () => void;
  /** Category order as listed in "Where it went", for the up/down arrows */
  categories?: string[];
  onNavigate?: (c: string) => void;
}) {
  const session = useSession();
  const [open, setOpen] = useState<Row | null>(null);
  const opened = useRef(false);
  useEffect(() => {
    opened.current = true;
  }, []);
  const rows = useMemo(() => rowsIn(category, session, period, stmt), [category, session, period, stmt]);
  const p = useMemo(() => buildPulse(session, period, stmt), [session, period, stmt]);
  const total = rows.reduce((a, r) => a + r.debit, 0);
  const monthKeys = stmt === 1 ? ["Sep", "Oct", "Nov"] : ["Dec", "Jan"];
  const months = monthKeys.map((m) => ({ m, v: rowsIn(category, session, "all", stmt).filter((r) => monthOf(r) === m).reduce((a, r) => a + r.debit, 0) }));
  const maxM = Math.max(...months.map((x) => x.v), 1);
  const color = category === UNCLEAR ? "var(--warning-solid)" : (catColor[category] ?? "var(--text-tertiary)");
  const chowdeck = rows.some((r) => r.name === "Chowdeck");
  const i = categories.indexOf(category);
  const prev = i > 0 ? categories[i - 1] : null;
  const next = i >= 0 && i < categories.length - 1 ? categories[i + 1] : null;
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 });
  }, [category]);

  // When a change moves the last row out, close the panel.
  useEffect(() => {
    if (!rows.length && !open) onClose();
  }, [rows.length, open, onClose]);

  if (open) return <TxnDetail row={open} back={() => setOpen(null)} onClose={onClose} category={category} stmt={stmt} />;

  return (
    <Sheet onClose={onClose} label={category} enter={!opened.current}>
      <div className="flex items-start gap-2 border-b border-hairline px-5 pt-5 pb-4 sm:gap-3 sm:px-7 sm:pt-7 sm:pb-5">
        <div className="flex-1">
          <h2 className="t-heading" aria-live="polite">{category}</h2>
          <p className="t-small text-fg-2">
            {rows.length} payment{rows.length === 1 ? "" : "s"} · {periodLabel(period, stmt)}
          </p>
        </div>
        {onNavigate && categories.length > 1 && (
          <div className="mr-1 flex items-center">
            <button
              onClick={() => prev && onNavigate(prev)}
              disabled={!prev}
              aria-label={prev ? `Previous category: ${prev}` : "No previous category"}
              title={prev ?? undefined}
              className="grid size-9 cursor-pointer place-items-center rounded-lg hover:bg-subtle disabled:cursor-default disabled:opacity-30 disabled:hover:bg-transparent"
            >
              <Icon icon={ArrowUp01Icon} size={18} />
            </button>
            <button
              onClick={() => next && onNavigate(next)}
              disabled={!next}
              aria-label={next ? `Next category: ${next}` : "No next category"}
              title={next ?? undefined}
              className="grid size-9 cursor-pointer place-items-center rounded-lg hover:bg-subtle disabled:cursor-default disabled:opacity-30 disabled:hover:bg-transparent"
            >
              <Icon icon={ArrowDown01Icon} size={18} />
            </button>
          </div>
        )}
        <CloseBtn onClick={onClose} />
      </div>
      <div ref={scroller} key={category} className="fade-in flex-1 overflow-y-auto px-5 py-5 sm:px-7 sm:py-6">
        <div className="flex items-end gap-4">
          <div className="flex-1">
            <p className="t-display tnum">{naira(total)}</p>
            <p className="t-caption mt-1 text-fg-2">
              {Math.round((total / (p.moneyOut || 1)) * 100)}% of your money out
              {period === "all" ? ` · about ${naira(Math.round(total / monthKeys.length / 100) * 100)} a month` : ""}
            </p>
          </div>
          <div className="flex items-end gap-2" aria-label="By month">
            {months.map((x) => (
              <div key={x.m} className="flex flex-col items-center gap-1">
                <span
                  title={`${x.m} · ${naira(x.v)}`}
                  className="w-[26px] rounded-[4px]"
                  style={{ height: Math.max(4, (x.v / maxM) * 52), background: color, opacity: period === "all" || period === x.m ? 1 : 0.35 }}
                />
                <span className="t-caption text-fg-2">{x.m}</span>
              </div>
            ))}
          </div>
        </div>

        {chowdeck && (
          <div className="mt-5 flex gap-3 rounded-xl bg-subtle p-4">
            <Icon icon={HelpCircleIcon} size={18} className="mt-0.5 shrink-0 text-fg" />
            <div>
              <p className="t-small font-medium">Chowdeck appears under 3 names on your statement. We grouped them.</p>
              <p className="t-mono mt-1 text-fg-2">PAYSTACK*CHOWDECK · CHOWDECK TECHNOLOGIES · FLW-CHOWDECK</p>
            </div>
          </div>
        )}

        {[...monthKeys].reverse().map((m) => {
          const list = rows.filter((r) => monthOf(r) === m);
          if (!list.length) return null;
          return (
            <div key={m} className="mt-6">
              <p className="t-caption flex items-center gap-1.5 text-fg-2 uppercase">
                <Icon icon={Calendar03Icon} size={14} />
                {monthName[m]} · {naira(list.reduce((a, r) => a + r.debit, 0))}
              </p>
              <ul className="mt-2">
                {list.map((r) => (
                  <li key={rowKey(r)}>
                    <button
                      onClick={() => setOpen(r)}
                      className="flex w-full cursor-pointer items-center gap-4 rounded-xl border border-transparent px-2.5 py-3 text-left hover:border-hairline hover:bg-hover"
                    >
                      <span className="t-small w-12 shrink-0 text-fg-2 sm:w-14">{day(r.date)}</span>
                      <span className="min-w-0 flex-1">
                        <span className="t-small block font-medium">{r.name}</span>
                        <span className="t-mono block truncate text-fg-2">{r.narration}</span>
                      </span>
                      <span className="t-small font-medium tnum">{naira(r.debit)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </Sheet>
  );
}

const choices = ["Food delivery", "Groceries", "Eating out", "Gifts", "Something else…"];
const why: Record<string, (n: string, count: number) => string> = {
  "Food delivery": (n, c) => `${n} is a food delivery app, and all ${c} of your ${n} payments look like orders.`,
  Groceries: (n) => `${n} is a supermarket, and these are card payments in store.`,
  Transport: (n) => `${n} is a ride-hailing app.`,
  "Airtime & data": () => "These are airtime and data top-ups for your own line.",
  Utilities: (n) => `${n} is your electricity provider.`,
  Subscriptions: (n) => `${n} charges you the same amount every month.`,
  "Cash withdrawals (POS)": () => "Cash taken out at a POS agent.",
};

function TxnDetail({ row, back, onClose, category, stmt }: { row: Row; back: () => void; onClose: () => void; category: string; stmt: 1 | 2 }) {
  const session = useSession();
  const same = statements[stmt].rows.filter((r) => r.name === row.name && r.debit > 0);
  const sameTotal = same.reduce((a, r) => a + r.debit, 0);
  const [all, setAll] = useState(same.length > 1);
  const [menu, setMenu] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const current = (() => {
    const k = classify(row, session);
    return k.type === "leftout" ? "Left out" : k.category;
  })();
  const options = [current, ...choices.filter((c) => c !== current)];

  function move(to: string) {
    setMenu(false);
    if (to === current) return;
    setSession((s) => {
      const o = { rows: { ...s.overrides?.rows }, names: { ...s.overrides?.names } };
      if (all) o.names[row.name] = to;
      else o.rows[rowKey(row)] = to;
      return { ...s, overrides: o };
    });
    setDone(to);
  }
  function undo() {
    setSession((s) => {
      const o = { rows: { ...s.overrides?.rows }, names: { ...s.overrides?.names } };
      delete o.names[row.name];
      delete o.rows[rowKey(row)];
      return { ...s, overrides: o };
    });
    setDone(null);
  }

  return (
    <Sheet onClose={onClose} label={row.name} enter={false}>
      <div className="flex items-center gap-3 border-b border-hairline px-5 py-4 sm:px-7 sm:py-5">
        <button onClick={back} aria-label={`Back to ${category}`} className="grid size-9 cursor-pointer place-items-center rounded-lg bg-subtle hover:bg-hairline">
          <Icon icon={ArrowLeft02Icon} size={18} className="text-fg" />
        </button>
        <span className="t-small flex-1 text-fg-2">{category}</span>
        <CloseBtn onClick={onClose} />
      </div>
      <div className="page-enter flex-1 overflow-y-auto px-5 py-6 sm:px-7 sm:py-7">
        <h2 className="t-title">{row.name}</h2>
        <p className="t-body mt-1 text-fg-2">
          {naira(row.debit)} · {day(row.date)} {row.date.slice(-4)} · {/POS|WEB/.test(row.narration) ? "card payment" : "transfer"}
        </p>

        <div className="mt-6 rounded-xl border border-dashed border-strong px-4 py-3.5">
          <p className="t-caption text-fg-3 uppercase">On your statement</p>
          <p className="t-mono mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-fg-2">
            <span>{row.date}</span>
            <span className="order-last basis-full sm:order-none sm:basis-0 sm:flex-1">{row.narration}</span>
            <span className="tnum">−{row.debit.toLocaleString("en-NG", { minimumFractionDigits: 2 })}</span>
          </p>
        </div>

        <p className="t-small mt-6 font-medium">Category</p>
        <div className="relative mt-2">
          <button
            onClick={() => setMenu((m) => !m)}
            aria-haspopup="listbox"
            aria-expanded={menu}
            className="t-body flex h-12 w-full cursor-pointer items-center justify-between rounded-lg border border-primary bg-surface px-4"
          >
            {done ?? current}
            <Icon icon={ArrowDown01Icon} size={16} />
          </button>
          {menu && (
            <ul role="listbox" className="absolute inset-x-0 top-[calc(100%+6px)] z-10 rounded-xl border border-hairline bg-elevated p-1.5 shadow-[0_12px_32px_rgba(0,0,0,.12)]">
              <li className="t-caption px-2.5 pt-1.5 pb-1 text-fg-3 uppercase">Suggested</li>
              {options.map((o) => (
                <li key={o} role="option" aria-selected={o === (done ?? current)}>
                  <button
                    onClick={() => move(o)}
                    className="group t-small flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-2.5 text-left hover:bg-subtle"
                  >
                    {o}
                    {o === (done ?? current) ? (
                      <Icon icon={Tick02Icon} size={16} className="text-fg" />
                    ) : (
                      <span className="t-caption hidden text-fg-2 group-hover:inline">
                        {all ? `Moves all ${same.length} · ${naira(sameTotal)}` : `Moves this ${naira(row.debit)}`}
                      </span>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {done ? (
          <div className="mt-4 flex items-center gap-2.5 rounded-xl bg-success-bg px-4 py-3 text-success">
            <Icon icon={CheckmarkCircle02Icon} size={18} className="text-success" />
            <span className="t-small flex-1">
              {all ? `Moved all ${same.length} ${row.name} payments to ${done}.` : `Moved this payment to ${done}.`} Your Pulse is
              updated.
            </span>
            <button onClick={undo} className="t-small flex cursor-pointer items-center gap-1 font-medium">
              <Icon icon={RefreshIcon} size={14} className="text-success" />
              Undo
            </button>
          </div>
        ) : (
          why[current] && (
            <div className="mt-6 flex gap-2.5">
              <Icon icon={HelpCircleIcon} size={18} className="mt-0.5 shrink-0" />
              <div>
                <p className="t-small font-medium">Why {current}?</p>
                <p className="t-small text-fg-2">{why[current](row.name, same.length)}</p>
              </div>
            </div>
          )
        )}

        {same.length > 1 && (
          <label className="t-small mt-6 flex cursor-pointer items-center gap-2.5">
            <input type="checkbox" checked={all} onChange={(e) => setAll(e.target.checked)} className="peer sr-only" />
            <span className="grid size-[18px] place-items-center rounded-[4px] border border-strong peer-checked:border-primary peer-checked:bg-primary peer-focus-visible:outline-2 peer-focus-visible:outline-primary">
              {all && <Icon icon={Tick02Icon} size={13} strokeWidth={2.5} className="text-on-primary" />}
            </span>
            Apply to all {same.length} {row.name} payments
          </label>
        )}

        <div className="mt-6 border-t border-hairline pt-5">
          <button onClick={() => move("__leftout")} className="t-small cursor-pointer font-medium hover:underline">
            Leave out of my picture
          </button>
        </div>
      </div>
    </Sheet>
  );
}

/* ---------- Export (9) ---------- */

export function ExportModal({ onClose, stmt = 1 }: { onClose: () => void; stmt?: 1 | 2 }) {
  const session = useSession();
  const statement1 = statements[stmt].rows;
  const range = stmt === 1 ? "Sep–Nov 2026" : "Dec 2026–Jan 2027";
  const [format, setFormat] = useState<"pdf" | "csv">("pdf");
  const [hide, setHide] = useState(true);
  const [raw, setRaw] = useState(false);
  const p = buildPulse(session, "all", stmt);
  const acct = hide ? "····4417" : "0123454417";
  const k = (n: number) => (n >= 1e6 ? `₦${(n / 1e6).toFixed(2)}m` : `₦${Math.round(n / 1000)}k`);

  const csvRows = statement1.map((r) => {
    const c = classify(r, session);
    const cat = c.type === "leftout" ? `Left out (${c.reason})` : c.category;
    const d = r.date.split("-");
    const iso = `${d[2]}-${({ Sep: "09", Oct: "10", Nov: "11", Dec: "12", Jan: "01" } as Record<string, string>)[d[1]]}-${d[0]}`;
    const amt = r.credit ? r.credit : -r.debit;
    return [iso, r.name, cat, amt, ...(raw ? [r.narration] : [])];
  });

  function download() {
    if (format === "csv") {
      const head = ["date", "name", "category", "amount", ...(raw ? ["statement_line"] : [])];
      const body = [head, ...csvRows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
      const url = URL.createObjectURL(new Blob([body], { type: "text/csv" }));
      const a = Object.assign(document.createElement("a"), { href: url, download: `NairaLenz ${range}.csv` });
      a.click();
      URL.revokeObjectURL(url);
    } else {
      window.open(`/pulse/summary?hide=${hide ? 1 : 0}&s=${stmt}`, "_blank");
    }
  }

  const share = `My Money Pulse, ${range} (${acct}): ${naira(p.moneyIn)} in, ${naira(p.moneyOut)} out, ${naira(p.leftOver)} left over. Made with NairaLenz.`;

  return (
    <Modal onClose={onClose} label="Export your Money Pulse" width={720}>
      <div className="flex items-start gap-4">
        <div className="flex-1">
          <h2 className="t-title">Export your Money Pulse</h2>
          <p className="t-small mt-1 text-fg-2">Made from your answers. Your statement itself is already deleted.</p>
        </div>
        <CloseBtn onClick={onClose} />
      </div>

      <div className="mt-7 grid gap-4 sm:grid-cols-2">
        <FormatCard selected={format === "pdf"} onClick={() => setFormat("pdf")} title="One-page summary" sub="PDF · the four numbers, where it went, people, small charges">
          <div className="h-full rounded-md bg-surface p-4">
            <p className="t-small font-medium">Money Pulse · {range}</p>
            <p className="t-caption mt-1 text-fg-2 tnum">
              {k(p.moneyIn)} in &nbsp; {k(p.moneyOut)} out &nbsp; {k(p.leftOver)} left
            </p>
            <div className="mt-3 h-1 w-[85%] rounded bg-primary" />
            {[60, 48, 40, 32].map((w) => (
              <div key={w} className="mt-2 h-1 rounded bg-hairline" style={{ width: `${w}%` }} />
            ))}
          </div>
        </FormatCard>
        <FormatCard selected={format === "csv"} onClick={() => setFormat("csv")} title="Every transaction" sub={`CSV · ${statement1.length} rows with clean names, categories and your labels`}>
          <pre className="t-mono overflow-hidden text-[11px] leading-[2.2] text-fg-2">
            {["date,name,category,amount", ...csvRows.slice(-4).reverse().map((r) => r.slice(0, 4).join(","))].join("\n")}
            {"\n…" + statement1.length + " rows"}
          </pre>
        </FormatCard>
      </div>

      <div className="mt-7 space-y-5">
        <Toggle label="Hide my account number" sub="Shows ····4417 instead of the full number. Good for sharing." on={hide} set={setHide} />
        <Toggle
          label="Include the original statement lines"
          sub="Adds a column with the raw narration (CSV only)"
          on={raw}
          set={setRaw}
          disabled={format !== "csv"}
        />
      </div>

      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        <Button size="lg" onClick={download}>
          <Icon icon={Download04Icon} size={18} className="text-on-primary" />
          Download {format === "pdf" ? "PDF" : "CSV"}
        </Button>
        <a
          href={`https://wa.me/?text=${encodeURIComponent(share)}`}
          target="_blank"
          rel="noreferrer"
          className="t-body inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-strong font-medium hover:bg-hover"
        >
          <Icon icon={WhatsappIcon} size={18} className="text-fg" />
          Share to WhatsApp
        </a>
      </div>
    </Modal>
  );
}

function FormatCard({ selected, onClick, title, sub, children }: { selected: boolean; onClick: () => void; title: string; sub: string; children: ReactNode }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={selected}
      className={`cursor-pointer rounded-2xl border p-4 text-left ${selected ? "border-primary ring-1 ring-primary" : "border-hairline hover:border-strong"}`}
    >
      <div className="h-[140px] overflow-hidden rounded-lg bg-subtle p-4 sm:h-[188px]">{children}</div>
      <p className="t-body mt-4 font-medium">{title}</p>
      <p className="t-small mt-1 text-fg-2">{sub}</p>
    </button>
  );
}

function Toggle({ label, sub, on, set, disabled }: { label: string; sub: string; on: boolean; set: (v: boolean) => void; disabled?: boolean }) {
  return (
    <label className={`flex items-center gap-4 ${disabled ? "opacity-50" : "cursor-pointer"}`}>
      <span className="flex-1">
        <span className="t-small block font-medium">{label}</span>
        <span className="t-small block text-fg-2">{sub}</span>
      </span>
      <input type="checkbox" role="switch" checked={on} disabled={disabled} onChange={(e) => set(e.target.checked)} className="peer sr-only" />
      <span className="relative h-5 w-9 rounded-full bg-hairline transition-colors peer-checked:bg-primary peer-focus-visible:outline-2 peer-focus-visible:outline-primary after:absolute after:top-0.5 after:left-0.5 after:size-4 after:rounded-full after:bg-surface after:transition-transform peer-checked:after:translate-x-4" />
    </label>
  );
}

/* ---------- Save your labels (10a → code → 10b) ---------- */

const DEMO_CODE = "481902";

export function SaveFlow({ onClose }: { onClose: () => void }) {
  const session = useSession();
  const [step, setStep] = useState<"ask" | "code" | "saved">(session.savedAs ? "saved" : "ask");
  const [contact, setContact] = useState(session.savedAs ?? "0803 460 2037");
  const answered = Object.values(session.answers).filter((a) => a && a !== "skip").length;
  const masked = contact.includes("@") ? contact.replace(/^(.).*(@.*)$/, "$1•••$2") : contact.replace(/^(\d{4})\s?\d{3}\s?(\d{4})$/, "$1 ••• $2");

  return (
    <Modal onClose={onClose} label="Save your labels">
      {step === "ask" && (
        <div className="fade-in text-center">
          <span className="mx-auto grid size-14 place-items-center rounded-full bg-success-bg">
            <Icon icon={Shield01Icon} size={24} className="text-success" />
          </span>
          <h2 className="t-title mt-6">Skip the questions next month.</h2>
          <p className="t-body mt-2 text-fg-2">
            Save your {answered || 5} answers. Next time you upload a statement, Chidi, Bolanle and the rest are already sorted.
          </p>
          <KeepPanel />
          <form
            className="mt-7 text-left"
            onSubmit={(e) => {
              e.preventDefault();
              if (contact.trim().length >= 5) setStep("code");
            }}
          >
            <label htmlFor="contact" className="t-small font-medium">
              Phone number or email
            </label>
            <input
              id="contact"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              className="t-body mt-2 h-12 w-full rounded-lg border border-primary bg-surface px-4 outline-none focus:ring-1 focus:ring-primary"
            />
            <p className="t-caption mt-2 text-fg-2">We’ll send a 6-digit code. No password to create.</p>
            <Button size="lg" type="submit" className="mt-6 w-full">
              Send code
            </Button>
          </form>
          <button onClick={onClose} className="t-body mt-4 cursor-pointer text-fg-2 hover:text-fg">
            Not now
          </button>
          <p className="t-caption mt-6 text-fg-2">If you don’t save, your labels are gone when you close this tab.</p>
        </div>
      )}
      {step === "code" && (
        <CodeStep
          masked={masked}
          onBack={() => setStep("ask")}
          onOk={() => {
            setSession((s) => ({ ...s, savedAs: contact }));
            setStep("saved");
          }}
        />
      )}
      {step === "saved" && (
        <div className="fade-in text-center">
          <span className="mx-auto grid size-14 place-items-center rounded-full bg-success-bg">
            <Icon icon={CheckmarkCircle02Icon} size={24} className="text-success" />
          </span>
          <h2 className="t-title mt-6">Your labels are saved.</h2>
          <p className="t-body mt-2 text-fg-2">
            Next time you upload a statement, Chidi, Bolanle, your mum and the others are sorted before you see them.
          </p>
          <KeepPanel />
          <Button size="lg" className="mt-7 w-full" onClick={onClose}>
            Back to my Money Pulse
          </Button>
          <p className="t-caption mt-5 text-fg-2">Signed in as {masked} · You can delete your labels any time in settings.</p>
        </div>
      )}
    </Modal>
  );
}

function KeepPanel() {
  return (
    <div className="mt-7 grid overflow-hidden rounded-xl border border-hairline text-left sm:grid-cols-2">
      <div className="bg-hover px-4 py-5">
        <p className="t-small font-medium">Never saved</p>
        <ul className="t-small mt-3 space-y-2">
          {["Your statement (deleted 21:42)", "Your PDF password", "Your full account number"].map((t) => (
            <li key={t} className="flex items-center gap-1.5 whitespace-nowrap">
              <Icon icon={Cancel01Icon} size={14} />
              {t}
            </li>
          ))}
        </ul>
      </div>
      <div className="px-4 py-5">
        <p className="t-small font-medium">We save</p>
        <ul className="t-small mt-3 space-y-2">
          {["Your 5 labels (Chidi = Rent…)", "Your Money Pulse summary"].map((t) => (
            <li key={t} className="flex items-center gap-1.5 whitespace-nowrap">
              <Icon icon={Tick02Icon} size={14} className="text-fg" />
              {t}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function CodeStep({
  masked,
  onBack,
  onOk,
  sub,
  footer = ["Your labels stay in this tab until the code goes through.", "Your labels are safe in this tab while you try again."],
}: {
  masked: string;
  onBack: () => void;
  onOk: () => void;
  sub?: string;
  footer?: [string, string] | null;
}) {
  const [digits, setDigits] = useState<string[]>(Array(6).fill(""));
  const [wrong, setWrong] = useState(false);
  const [tries, setTries] = useState(3);
  const [wait, setWait] = useState(24);
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    refs.current[0]?.focus();
  }, []);
  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  function set(i: number, v: string) {
    const clean = v.replace(/\D/g, "");
    if (clean.length > 1) {
      // Pasted the whole code
      const next = clean.slice(0, 6).split("");
      const filled = [...next, ...Array(6 - next.length).fill("")];
      setDigits(filled);
      if (next.length === 6) check(filled.join(""));
      return;
    }
    const next = [...digits];
    next[i] = clean;
    setDigits(next);
    setWrong(false);
    if (clean && i < 5) refs.current[i + 1]?.focus();
    if (next.every(Boolean)) check(next.join(""));
  }
  function check(code: string) {
    if (code === DEMO_CODE) return setTimeout(onOk, 250);
    setWrong(true);
    setTries((t) => t - 1);
  }
  function resend() {
    setDigits(Array(6).fill(""));
    setWrong(false);
    setWait(24);
    refs.current[0]?.focus();
  }

  return (
    <div className="text-center">
      <span className="mx-auto grid size-14 place-items-center rounded-full bg-subtle">
        <Icon icon={Message01Icon} size={24} className="text-fg" />
      </span>
      <h2 className="t-title mt-6">Check your phone</h2>
      <p className="t-body mt-2 text-fg-2">{sub ?? `We sent a 6-digit code to ${masked}. Your answers save as soon as the last digit is in.`}</p>
      <div className="mt-7 text-left">
        <p className="t-small font-medium">Enter the code</p>
        <div className="mt-2 grid grid-cols-6 gap-1.5 sm:gap-2.5">
          {digits.map((d, i) => (
            <input
              key={i}
              ref={(el) => {
                refs.current[i] = el;
              }}
              inputMode="numeric"
              autoComplete={i === 0 ? "one-time-code" : "off"}
              aria-label={`Digit ${i + 1}`}
              value={d}
              onChange={(e) => set(i, e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Backspace" && !d && i > 0) refs.current[i - 1]?.focus();
              }}
              className={`t-title h-14 w-full rounded-lg border text-center tnum outline-none focus:border-primary focus:ring-1 focus:ring-primary ${
                wrong ? "border-danger-solid bg-danger-bg" : "border-strong bg-surface"
              }`}
            />
          ))}
        </div>
        {wrong ? (
          <>
            <p className="t-caption mt-2.5 flex items-center gap-1.5 text-danger">
              <Icon icon={AlertCircleIcon} size={14} className="text-danger" />
              That code doesn’t match. Check the latest SMS. {tries} {tries === 1 ? "try" : "tries"} left.
            </p>
            <p className="t-caption mt-2">
              <button onClick={resend} className="cursor-pointer underline underline-offset-2">Send a new code</button> ·{" "}
              <button onClick={onBack} className="cursor-pointer underline underline-offset-2">Wrong number? Change it</button>
            </p>
          </>
        ) : (
          <p className="t-caption mt-2.5 text-fg-2">
            {wait > 0 ? (
              `Didn’t get it? Resend in 0:${String(wait).padStart(2, "0")}`
            ) : (
              <button onClick={resend} className="cursor-pointer underline underline-offset-2">Didn’t get it? Send a new code</button>
            )}{" "}
            · <button onClick={onBack} className="cursor-pointer underline underline-offset-2">Wrong number? Change it</button>
          </p>
        )}
        <p className="t-caption mt-1 text-fg-3">Demo code: {DEMO_CODE}</p>
      </div>
      <button onClick={onBack} className="t-body mt-6 cursor-pointer text-fg-2 hover:text-fg">
        Back
      </button>
      {footer && <p className="t-caption mt-6 text-fg-2">{wrong ? footer[1] : footer[0]}</p>}
    </div>
  );
}
