"use client";

import {
  Alert02Icon,
  ArrowDown02Icon,
  ArrowRight02Icon,
  ArrowUp02Icon,
  CheckmarkCircle02Icon,
  File01Icon,
  Upload04Icon,
} from "@hugeicons/core-free-icons";
import { DemoStates, FlowHeader, Page, naira } from "@/components/flow";
import { ButtonLink, Icon } from "@/components/ui";
import { statement1 as rows } from "@/data/statement1";
import { statements } from "@/data/statements";
import { useSession } from "@/lib/session";

export type CheckState = "passed" | "failed" | "incomplete";

// Computed from the statement itself, not typed in.
const first = rows[0];
const opening = first.balance + first.debit - first.credit;
const moneyIn = rows.reduce((s, r) => s + r.credit, 0);
const moneyOut = rows.reduce((s, r) => s + r.debit, 0);
const credits = rows.filter((r) => r.credit > 0).length;
const debits = rows.filter((r) => r.debit > 0).length;
const closingStatement = rows[rows.length - 1].balance;
const r2 = (n: number) => Math.round(n * 100) / 100;

const data = {
  passed: { inN: credits, inV: moneyIn, outN: debits, outV: moneyOut, sum: r2(opening + moneyIn - moneyOut) as number | null },
  failed: { inN: credits, inV: moneyIn, outN: debits - 1, outV: moneyOut - 5000, sum: r2(opening + moneyIn - moneyOut + 5000) as number | null },
  incomplete: { inN: 6, inV: 1129500, outN: 101, outV: 1012140.2, sum: null as number | null },
};

const copy = {
  passed: {
    pill: "Balance check passed",
    title: "Every naira is accounted for.",
    body: "We added up every line and landed exactly on your bank’s closing balance. Nothing was skipped.",
  },
  failed: {
    pill: "Balance check failed",
    title: "₦5,000.00 doesn’t add up.",
    body: "Our total doesn’t match your bank’s closing balance, so a line is probably missing. Most often it’s a page that didn’t come through.",
  },
  incomplete: {
    pill: "Balance check incomplete",
    title: "We could only read 4 of 6 pages.",
    body: "Pages 5 and 6 came through as images, so the sum can’t be checked. Your insights would miss the last weeks of November.",
  },
};

export function CheckView({ state }: { state: CheckState }) {
  const stmt = useSession().stmt ?? 1;
  const st = statements[stmt];
  const live = (() => {
    const rs = st.rows;
    const op = rs[0].balance + rs[0].debit - rs[0].credit;
    const i = rs.reduce((a, r) => a + r.credit, 0);
    const o = rs.reduce((a, r) => a + r.debit, 0);
    return { op, i, o, inN: rs.filter((r) => r.credit).length, outN: rs.filter((r) => r.debit).length, close: rs[rs.length - 1].balance };
  })();
  const opening = live.op;
  const closingStatement = live.close;
  const d =
    stmt === 2 && state === "passed"
      ? { inN: live.inN, inV: live.i, outN: live.outN, outV: live.o, sum: r2(live.op + live.i - live.o) as number | null }
      : data[state];
  const c = copy[state];
  const diff = d.sum === null ? null : r2(d.sum - closingStatement);
  const pillCls = {
    passed: "bg-success-bg text-success",
    failed: "bg-danger-bg text-danger",
    incomplete: "bg-warning-bg text-warning",
  }[state];
  const pillIcon = { passed: CheckmarkCircle02Icon, failed: Alert02Icon, incomplete: Alert02Icon }[state];

  return (
    <Page>
      <FlowHeader step="Step 2 of 3 · Read › Check" back={false} />
      <main className="flex flex-1 justify-center px-4 py-10 sm:px-6 sm:py-16">
        <div className="w-full max-w-[560px]">
          <span className={`t-caption inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 ${pillCls}`}>
            <Icon icon={pillIcon} size={14} className="text-current" />
            {c.pill}
          </span>
          <h1 className="t-display mt-4">{c.title}</h1>
          <p className="t-body mt-2 text-fg-2">{c.body}</p>

          <div className="stagger mt-7 overflow-hidden rounded-2xl border border-hairline bg-surface">
            <Row label="Opening balance" sub={st.opening} value={naira(opening, 2)} />
            <Row label="Money in" sub={`${d.inN} credits`} value={naira(d.inV, 2)} icon="in" />
            <Row label="Money out" sub={`${d.outN} debits`} value={naira(d.outV, 2)} icon="out" />
            <div className="border-t border-hairline" />
            <Row label="Closing balance, our sum" value={d.sum === null ? "—" : naira(d.sum, 2)} strong valueCls={state === "failed" ? "text-danger" : ""} />
            <Row label="Closing balance on your statement" sub={st.closing} value={naira(closingStatement, 2)} strong tint />
            <div
              className={`flex items-center justify-between px-5 py-4 ${
                state === "passed" ? "bg-success-bg text-success" : state === "failed" ? "bg-danger-bg text-danger" : "bg-warning-bg text-warning"
              }`}
            >
              <span className="t-small pl-9 font-medium">Difference</span>
              <span className="t-small tnum font-medium">{diff === null ? "Can’t check" : naira(Math.abs(diff), 2)}</span>
            </div>
          </div>

          {state === "failed" && (
            <div className="mt-4 flex gap-3 rounded-xl bg-subtle p-4">
              <Icon icon={File01Icon} size={18} className="mt-0.5 shrink-0" />
              <div>
                <p className="t-small font-medium">Where the balance breaks: page 3, between 12 Oct and 14 Oct</p>
                <p className="t-small mt-1 text-fg-2">
                  The running balance jumps by ₦5,000.00 there. Check that page in your bank app, or download the
                  statement again.
                </p>
              </div>
            </div>
          )}
          {state === "incomplete" && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {[1, 2, 3, 4, 5, 6].map((p) => (
                <span
                  key={p}
                  className={`t-caption rounded-md px-2 py-1 ${p > 4 ? "bg-warning-bg text-warning" : "bg-subtle text-fg-2"}`}
                >
                  Page {p}
                </span>
              ))}
            </div>
          )}

          {state === "passed" ? (
            <>
              <p className="t-caption mt-4 text-fg-2">
                These are your raw totals. Next, we take out transfers between your own accounts and money you only
                passed on, so the real picture is clearer.
              </p>
              <ButtonLink href="/first-read" size="lg" className="mt-6 w-full">
                See what we found
                <Icon icon={ArrowRight02Icon} size={18} className="text-on-primary" />
              </ButtonLink>
            </>
          ) : (
            <>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <ButtonLink href="/upload" className="h-10">
                  <Icon icon={Upload04Icon} size={16} className="text-on-primary" />
                  Upload the statement again
                </ButtonLink>
                <ButtonLink href="/first-read?incomplete=1" variant="outline" className="h-10">
                  Continue anyway
                </ButtonLink>
              </div>
              <p className="t-caption mt-3 text-fg-2">
                If you continue, your insights will carry a “may be incomplete” label.
              </p>
            </>
          )}
        </div>
      </main>
      <DemoStates
        current={state}
        states={[
          { key: "passed", label: "Adds up", href: "/check" },
          { key: "failed", label: "Doesn’t add up (₦5,000 missing)", href: "/check?state=failed" },
          { key: "incomplete", label: "Pages unreadable", href: "/check?state=incomplete" },
        ]}
      />
    </Page>
  );
}

function Row({
  label,
  sub,
  value,
  icon,
  strong,
  tint,
  valueCls = "",
}: {
  label: string;
  sub?: string;
  value: string;
  icon?: "in" | "out";
  strong?: boolean;
  tint?: boolean;
  valueCls?: string;
}) {
  return (
    <div className={`flex items-center gap-3 px-5 py-4 ${tint ? "bg-hover" : ""}`}>
      <span className="grid size-6 shrink-0 place-items-center">
        {icon && (
          <span className={`grid size-6 place-items-center rounded-full ${icon === "in" ? "bg-success-bg" : "bg-danger-bg"}`}>
            <Icon icon={icon === "in" ? ArrowDown02Icon : ArrowUp02Icon} size={13} className={icon === "in" ? "text-success" : "text-danger"} />
          </span>
        )}
      </span>
      <div className="flex-1">
        <p className={`t-small ${strong ? "font-medium" : ""}`}>{label}</p>
        {sub && <p className="t-caption text-fg-2">{sub}</p>}
      </div>
      <span className={`t-small tnum ${strong ? "font-medium" : ""} ${valueCls}`}>{value}</span>
    </div>
  );
}
