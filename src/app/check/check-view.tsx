"use client";

import {
  Alert02Icon,
  AlertCircleIcon,
  ArrowDown02Icon,
  ArrowRight02Icon,
  ArrowUp02Icon,
  CheckmarkCircle02Icon,
  Image01Icon,
} from "@hugeicons/core-free-icons";
import { DemoStates, FlowHeader, Page, naira } from "@/components/flow";
import { ButtonLink, Icon } from "@/components/ui";
import { statement1 as rows } from "@/data/statement1";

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
  const d = data[state];
  const c = copy[state];
  const diff = d.sum === null ? null : r2(d.sum - closingStatement);
  const pillCls = {
    passed: "bg-success-bg text-success",
    failed: "bg-danger-bg text-danger",
    incomplete: "bg-warning-bg text-warning",
  }[state];
  const pillIcon = { passed: CheckmarkCircle02Icon, failed: AlertCircleIcon, incomplete: Alert02Icon }[state];

  return (
    <Page>
      <FlowHeader step="Step 2 of 3 · Read › Check" back={false} />
      <main className="flex flex-1 justify-center px-6 py-16">
        <div className="w-full max-w-[560px]">
          <span className={`t-caption inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 ${pillCls}`}>
            <Icon icon={pillIcon} size={14} className="text-current" />
            {c.pill}
          </span>
          <h1 className="t-display mt-4">{c.title}</h1>
          <p className="t-body mt-2 text-fg-2">{c.body}</p>

          <div className="mt-7 overflow-hidden rounded-2xl border border-hairline bg-surface">
            <Row label="Opening balance" sub="1 Sep 2026" value={naira(opening, 2)} />
            <Row label="Money in" sub={`${d.inN} credits`} value={naira(d.inV, 2)} icon="in" />
            <Row label="Money out" sub={`${d.outN} debits`} value={naira(d.outV, 2)} icon="out" />
            <div className="border-t border-hairline" />
            <Row label="Closing balance, our sum" value={d.sum === null ? "—" : naira(d.sum, 2)} strong />
            <Row label="Closing balance on your statement" sub="30 Nov 2026" value={naira(closingStatement, 2)} strong tint />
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
            <div className="mt-4 rounded-xl border border-danger-solid/40 p-4">
              <p className="t-small font-medium">Where the balance breaks: page 3, between 12 Oct and 14 Oct</p>
              <p className="t-small mt-1 text-fg-2">
                The running balance jumps by ₦5,000.00 there. Check that page in your bank app, or download the
                statement again.
              </p>
            </div>
          )}
          {state === "incomplete" && (
            <div className="mt-4 grid grid-cols-6 gap-2">
              {[1, 2, 3, 4, 5, 6].map((p) => (
                <div
                  key={p}
                  className={`flex flex-col items-center gap-1 rounded-lg border px-2 py-2.5 ${
                    p > 4 ? "border-warning-solid bg-warning-bg" : "border-hairline"
                  }`}
                >
                  <Icon
                    icon={p > 4 ? Image01Icon : CheckmarkCircle02Icon}
                    size={16}
                    className={p > 4 ? "text-warning" : "text-success"}
                  />
                  <span className={`t-caption ${p > 4 ? "text-warning" : "text-fg-2"}`}>Page {p}</span>
                </div>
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
              <div className="mt-6 grid grid-cols-2 gap-3">
                <ButtonLink href="/upload" size="lg">
                  Upload the statement again
                </ButtonLink>
                <ButtonLink href="/first-read?incomplete=1" size="lg" variant="outline">
                  Continue anyway
                </ButtonLink>
              </div>
              <p className="t-caption mt-3 text-center text-fg-2">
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
}: {
  label: string;
  sub?: string;
  value: string;
  icon?: "in" | "out";
  strong?: boolean;
  tint?: boolean;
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
      <span className={`t-small tnum ${strong ? "font-medium" : ""}`}>{value}</span>
    </div>
  );
}
