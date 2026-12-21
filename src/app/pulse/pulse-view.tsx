"use client";

import {
  Alert02Icon,
  ArrowDown02Icon,
  ArrowUp02Icon,
  ArrowDataTransferHorizontalIcon,
  ArrowRight02Icon,
  ArrowTurnBackwardIcon,
  Cancel01Icon,
  CheckmarkCircle02Icon,
  CreditCardPosIcon,
  Message01Icon,
  MoneyExchange01Icon,
  SecurityCheckIcon,
  Stamp01Icon,
  Upload04Icon,
} from "@hugeicons/core-free-icons";
import { AnimatePresence } from "motion/react";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { Avatar } from "@/components/avatar";
import { DemoStates, naira } from "@/components/flow";
import { ThemeToggle } from "@/components/theme-toggle";
import { Brand, Button, ButtonLink, Icon } from "@/components/ui";
import { UNCLEAR, buildPulse, catColor, curve, type Period } from "@/lib/pulse";
import { setSession, useSession, type Session } from "@/lib/session";
import { DrillDown, ExportModal, SaveFlow } from "./overlays";

const ALL_CLEAR: Session = {
  self: "mine",
  answers: { chidi: "Rent", bolanle: "Savings/Thrift", mummy: "Family support", emeka: "Yes, leave both out", kemi: "Side hustle income" },
  remember: { chidi: true, bolanle: true, mummy: true, kemi: true },
};

type Tab = Period | "prev";
const periodsFor = (stmt: 1 | 2): { key: Tab; label: string }[] =>
  stmt === 1
    ? [
        { key: "all", label: "3 months" },
        { key: "Sep", label: "Sep" },
        { key: "Oct", label: "Oct" },
        { key: "Nov", label: "Nov" },
      ]
    : [
        { key: "all", label: "2 months" },
        { key: "Dec", label: "Dec" },
        { key: "Jan", label: "Jan" },
        { key: "prev", label: "Sep – Nov" },
      ];
const periodText = (stmt: 1 | 2, p: Period) =>
  p === "all"
    ? stmt === 1
      ? "1 Sep – 30 Nov 2026"
      : "1 Dec 2026 – 31 Jan 2027"
    : ({ Sep: "1 – 30 Sep 2026", Oct: "1 – 31 Oct 2026", Nov: "1 – 30 Nov 2026", Dec: "1 – 31 Dec 2026", Jan: "1 – 31 Jan 2027" } as Record<string, string>)[p];
const fullMonth: Record<string, string> = { Sep: "September", Oct: "October", Nov: "November", Dec: "December", Jan: "January" };
let monthsInView = 3;
const over = (p: Period) => (p === "all" ? `over ${monthsInView} months` : `in ${fullMonth[p]}`);

const pct = (v: number) => (v < 0.01 ? `${(v * 100).toFixed(1)}%` : `${Math.round(v * 100)}%`);

export function PulseView({ demo, open }: { demo?: string; open?: string }) {
  const session = useSession();
  const [tab, setTab] = useState<Tab>("all");
  const stmtLoaded = session.stmt ?? 1;
  const viewStmt: 1 | 2 = tab === "prev" ? 1 : stmtLoaded;
  const period: Period = tab === "prev" ? "all" : tab;
  monthsInView = viewStmt === 1 ? 3 : 2;
  const returning = stmtLoaded === 2;
  const [drill, setDrill] = useState<string | null>(open ?? null);
  const [overlay, setOverlay] = useState<"export" | "save" | null>(null);

  // Demo shortcuts: jump straight to a fully answered or an untouched Pulse.
  useEffect(() => {
    if (demo === "clear") setSession(() => ALL_CLEAR);
    if (demo === "unclear") setSession(() => ({ answers: {}, remember: {} }));
    if (demo) window.history.replaceState(null, "", "/pulse");
  }, [demo]);

  const p = useMemo(() => buildPulse(session, period, viewStmt), [session, period, viewStmt]);
  const total = useMemo(() => buildPulse(session, "all", viewStmt), [session, viewStmt]);
  const prev = useMemo(() => (returning ? buildPulse(session, "all", 1) : null), [session, returning]);
  const clear = total.unclear === 0;
  const answeredCount = Object.values(session.answers).filter((a) => a && a !== "skip").length;

  return (
    <div className="min-h-screen bg-canvas">
      <header className="border-b border-hairline bg-surface">
        <div className="mx-auto flex h-[72px] max-w-[1200px] items-center gap-2 px-4 sm:px-6">
          <Brand />
          <div className="flex-1" />
          <ThemeToggle />
          <Button variant="outline" className="h-10 px-3 sm:px-4" onClick={() => setOverlay("export")} aria-label="Export">
            <Icon icon={Upload04Icon} size={16} className="text-fg" />
            <span className="hidden sm:inline">Export</span>
          </Button>
          {returning ? (
            <>
              <ButtonLink href="/upload" className="h-10 px-4">
                <span className="sm:hidden">Upload</span>
                <span className="hidden sm:inline">Upload new statement</span>
              </ButtonLink>
              <span className="t-small grid size-9 place-items-center rounded-full bg-subtle" title="Signed in as 0803 ••• 2037">
                TA
              </span>
            </>
          ) : session.savedAs ? (
            <Button variant="secondary" className="h-10 px-4" onClick={() => setOverlay("save")}>
              <Icon icon={CheckmarkCircle02Icon} size={16} className="text-success" />
              Labels saved
            </Button>
          ) : (
            <Button className="h-10 px-4" onClick={() => setOverlay("save")}>
              <span className="sm:hidden">Save labels</span>
              <span className="hidden sm:inline">Save my labels</span>
            </Button>
          )}
        </div>
      </header>

      <main className="stagger mx-auto max-w-[1200px] px-4 pt-8 pb-20 sm:px-6 sm:pt-12">
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="t-display">Your Money Pulse</h1>
            <p className="t-body mt-1.5 text-fg-2">
              {periodText(viewStmt, period)} · GTBank ····4417
              {returning ? (viewStmt === 2 ? " · your 2nd statement" : " · your 1st statement") : ""}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            {clear ? (
              <span className="t-caption inline-flex items-center gap-1.5 rounded-full bg-success-bg px-2.5 py-1 whitespace-nowrap text-success">
                <Icon icon={CheckmarkCircle02Icon} size={14} className="text-success" />
                {returning && viewStmt === 2 ? "100% clear · 16 sorted from your labels" : "100% clear · every naira explained"}
              </span>
            ) : (
              <span className="t-caption inline-flex items-center gap-1.5 rounded-full bg-warning-bg px-2.5 py-1 whitespace-nowrap text-warning">
                <Icon icon={Alert02Icon} size={14} className="text-warning" />
                {naira(total.unclear)} still unclear
              </span>
            )}
            <div role="tablist" aria-label="Period" className="-mx-1 flex max-w-full gap-1 overflow-x-auto px-1">
              {periodsFor(stmtLoaded).map((x) => (
                <button
                  key={x.key}
                  role="tab"
                  aria-selected={tab === x.key}
                  onClick={() => setTab(x.key)}
                  className={`t-small h-8 shrink-0 cursor-pointer rounded-lg px-3 whitespace-nowrap ${
                    tab === x.key ? "bg-surface font-medium shadow-[0_1px_2px_rgba(0,0,0,.06)]" : "text-fg-2 hover:bg-hairline/60 hover:text-fg"
                  }`}
                >
                  {x.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* KPI strip */}
        <section className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-hairline bg-hairline md:grid-cols-4">
          <Kpi
            label="Money in"
            mark="var(--success-solid)"
            value={naira(clear ? p.moneyIn : p.knownIn)}
            sub={
              clear || !p.unclearIn
                ? p.moneyIn - p.salary > 0
                  ? `Salary ${naira(p.salary)} + ${p.sideIncome ? "side income" : "other"} ${naira(p.moneyIn - p.salary)}`
                  : `Salary ${naira(p.salary)}`
                : `+${naira(p.unclearIn)} we couldn’t place`
            }
            subCls={!clear && p.unclearIn ? "text-warning" : ""}
          />
          <Kpi
            label="Money out"
            mark="var(--danger-solid)"
            value={naira(p.knownOut)}
            sub={
              p.unclearOut
                ? `+${naira(p.unclearOut)} unclear`
                : p.months > 1
                  ? `About ${naira(Math.round(p.moneyOut / p.months / 1000) * 1000)} a month`
                  : `${naira(p.moneyOut)} this month`
            }
            subCls={p.unclearOut ? "text-warning" : ""}
            divider
          />
          <Kpi
            label="Left over"
            value={p.unclear ? "—" : p.leftOver < 0 ? `−${naira(-p.leftOver)}` : naira(p.leftOver)}
            sub={
              p.unclear
                ? "Shows once everything is clear"
                : p.leftOver < 0
                  ? "You spent more than came in"
                  : `${Math.round((p.leftOver / p.moneyIn) * 100)}% of what came in`
            }
            valueCls={!p.unclear && p.leftOver < 0 ? "text-danger" : ""}
            divider
          />
          <Kpi
            label="Small charges"
            value={naira(p.charges.total)}
            sub={`${p.charges.count} charges${p.months > 1 ? ` · about ${naira(Math.floor(p.charges.total / p.months))} a month` : ""}`}
            divider
          />
        </section>

        {/* What stands out */}
        {clear && viewStmt === 2 ? (
          <Insight2 session={session} />
        ) : clear ? (
          <section className="mt-6 flex items-center gap-6 rounded-xl bg-insight px-5 py-5 sm:px-6 sm:py-6">
            <div className="flex-1">
              <p className="t-caption text-fg-2 uppercase">What stands out</p>
              <p className="t-heading mt-2">
                Rent, thrift and family support are {Math.round((p.fixedPeople / p.moneyOut) * 100)}% of your money out.
              </p>
              <p className="t-small mt-2 max-w-[680px] text-fg-2">
                Chidi, Bolanle and your mum get {naira(p.fixedPeople)} between them {over(period)}. You told us what each
                one is, so this is your real fixed spending, not a guess.
              </p>
            </div>
            <Image src="/insight.png" alt="" width={203} height={96} className="hidden md:block" />
          </section>
        ) : (
          <section className="mt-6 flex flex-wrap items-center gap-5 rounded-xl border border-warning-solid/40 bg-warning-bg px-5 py-5 sm:gap-6 sm:px-6 sm:py-6">
            <div className="flex-1">
              <p className="t-caption text-warning uppercase">Still unclear</p>
              <p className="t-heading mt-2">
                {naira(total.unclear)} is still unclear, nearly half your money out.
              </p>
              <p className="t-small mt-2 max-w-[680px] text-fg-2">
                We won’t guess what it is. Answer {5 - answeredCount === 5 ? "5 quick questions" : "the rest of the questions"} and
                every number here gets sharper, including what’s left over.
              </p>
            </div>
            <ButtonLink href="/clarify" size="lg">
              {answeredCount ? "Finish the questions" : "Answer 5 quick questions"}
              <Icon icon={ArrowRight02Icon} size={18} className="text-on-primary" />
            </ButtonLink>
          </section>
        )}

        <PaydayCurve period={period} stmt={viewStmt} />

        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1fr_460px]">
          {/* Where it went */}
          <section className="min-w-0 rounded-xl border border-hairline bg-surface p-5 sm:p-6">
            <h2 className="t-body font-medium">Where it went</h2>
            <p className="t-caption mt-0.5 text-fg-2">
              {naira(p.moneyOut)} out {over(period)}, by what it was for
            </p>
            <ul className="mt-5 space-y-[7px]">
              {p.categories.map((c) => {
                const max = p.categories.find((x) => x.name !== UNCLEAR)?.value ?? 1;
                const top = p.categories[0].value;
                const unclearRow = c.name === UNCLEAR;
                return (
                  <li key={c.name}>
                    <button
                      onClick={() => setDrill(c.name)}
                      className="-mx-2 grid w-[calc(100%+16px)] cursor-pointer grid-cols-[1fr_auto_40px] items-center gap-x-3 gap-y-1.5 rounded-lg px-2 py-1.5 text-left hover:bg-hover sm:grid-cols-[170px_1fr_90px_44px] sm:gap-y-0 sm:py-1"
                    >
                    <span className={`t-small ${unclearRow ? "font-medium text-warning" : ""}`}>{c.name}</span>
                    <span className="order-last col-span-3 h-2 sm:order-none sm:col-span-1">
                      <span
                        className="bar block h-full rounded-full"
                        style={{
                          clipPath: `inset(0 ${100 - Math.max(1.5, (c.value / Math.max(top, max)) * 100)}% 0 0 round 999px)`,
                          background: unclearRow
                            ? "repeating-linear-gradient(90deg, var(--warning-solid) 0 6px, transparent 6px 9px)"
                            : (catColor[c.name] ?? "var(--cat-other)"),
                        }}
                      />
                    </span>
                    <span className="t-small text-right font-medium tnum">{naira(c.value)}</span>
                    <span className="t-caption text-right tnum text-fg-2">{pct(c.share)}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>

          <div className="space-y-6">
            {/* People */}
            <section className="rounded-xl border border-hairline bg-surface p-5 sm:p-6">
              <h2 className="t-body font-medium">People you send money to</h2>
              <p className="t-caption mt-0.5 text-fg-2">
                {p.people.some((x) => !x.label)
                  ? `${p.people.filter((x) => !x.label).length} not labelled yet`
                  : returning && viewStmt === 2
                    ? "From your saved labels"
                    : "Labelled by you"}
              </p>
              <ul className="mt-4 space-y-1">
                {p.people.map((x) => (
                  <li key={x.id} className="flex items-center gap-3 py-2">
                    <Avatar initials={x.initials} tone={x.tone} size={32} />
                    <div className="flex-1">
                      <p className="t-small font-medium">{x.name}</p>
                      <p className={`t-caption ${x.label ? "text-fg-2" : "text-warning"}`}>
                        {x.label ? `${x.label} · ${x.freq}` : "Not labelled yet"}
                      </p>
                    </div>
                    <span className="t-small font-medium tnum">{naira(x.total)}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* Since your last statement (2nd statement) or Left out */}
            {returning && viewStmt === 2 && period === "all" && prev ? (
              <SinceLast now={p} prev={prev} />
            ) : (
            <section className="rounded-xl border border-hairline bg-surface p-5 sm:p-6">
              <div className="flex items-center justify-between">
                <h2 className="t-body font-medium">Left out, and why</h2>
                <span className="t-body font-medium tnum">{naira(p.leftOut.total)}</span>
              </div>
              <ul className="mt-3 space-y-1">
                {p.leftOut.self > 0 && (
                  <LeftOut icon={ArrowDataTransferHorizontalIcon} tone="success" title="Your own Kuda account" sub={`${p.leftOut.selfN} transfers · money didn’t leave you`} value={p.leftOut.self} />
                )}
                {p.leftOut.passon > 0 && (
                  <LeftOut icon={ArrowTurnBackwardIcon} tone="info" title="Passed on, Emeka to Samuel" sub="In and out the next day" value={p.leftOut.passon} />
                )}
                {p.leftOut.reversed > 0 && (
                  <LeftOut icon={Cancel01Icon} tone="danger" title="Failed transfer to Kunle" sub="Reversed the next day" value={p.leftOut.reversed} />
                )}
                {p.leftOut.manual > 0 && (
                  <LeftOut icon={Cancel01Icon} tone="info" title="Left out by you" sub={`${p.leftOut.manualN} payment${p.leftOut.manualN > 1 ? "s" : ""} · from a category`} value={p.leftOut.manual} />
                )}
                {p.leftOut.total === 0 && <li className="t-small py-2 text-fg-2">Nothing left out {over(period)}.</li>}
              </ul>
              {!clear && (
                <p className="t-caption mt-3 text-fg-2">
                  Your Kuda transfers and the money passed on stay in Unclear until you answer.
                </p>
              )}
            </section>
            )}

            {/* Small charges */}
            <section className="rounded-xl border border-hairline bg-surface p-5 sm:p-6">
              <h2 className="t-body font-medium">Small charges you didn’t notice</h2>
              <p className="t-caption mt-0.5 text-fg-2">
                {p.charges.count} charges · {naira(p.charges.total)} {over(period).replace("over ", "in ")}
                {p.months > 1 ? ` · about ${naira(Math.floor(p.charges.total / p.months))} a month` : ""}
              </p>
              <ul className="mt-4 space-y-1">
                {p.charges.groups.map((g) => (
                  <li key={g.key} className="flex items-center gap-3 py-2">
                    <span className="grid size-8 place-items-center rounded-full bg-subtle">
                      <Icon icon={chargeIcon[g.key]} size={16} />
                    </span>
                    <div className="flex-1">
                      <p className="t-small font-medium">{g.label}</p>
                      <p className="t-caption text-fg-2">
                        {g.key === "sms"
                          ? `${g.rows.length} month${g.rows.length > 1 ? "s" : ""}`
                          : g.key === "maint"
                            ? "Once a quarter"
                            : `${g.rows.length} × ${naira(g.each ?? 0, g.key === "nip" ? 2 : 0)}${g.key === "stamp" ? " on money in" : ""}`}
                      </p>
                    </div>
                    <span className="t-small font-medium tnum">{naira(g.total)}</span>
                  </li>
                ))}
              </ul>
              <p className="t-caption mt-3 text-fg-2">Biggest one to cut: POS cash withdrawals cost you ₦100 each time.</p>
            </section>
          </div>
        </div>
      </main>

      <AnimatePresence>
        {drill && (
          <DrillDown
            key="drill"
            category={drill}
            period={period}
            stmt={viewStmt}
            onClose={() => setDrill(null)}
            categories={p.categories.map((c) => c.name)}
            onNavigate={setDrill}
          />
        )}
        {overlay === "export" && <ExportModal key="export" onClose={() => setOverlay(null)} stmt={viewStmt} />}
        {overlay === "save" && <SaveFlow key="save" onClose={() => setOverlay(null)} />}
      </AnimatePresence>

      <DemoStates
        current={clear ? "clear" : "unclear"}
        states={[
          { key: "clear", label: "All clear (every question answered)", href: "/pulse?demo=clear" },
          { key: "unclear", label: "With unclear money (skipped)", href: "/pulse?demo=unclear" },
          { key: "drill", label: "Open Food delivery", href: "/pulse?open=Food%20delivery" },
        ]}
      />
    </div>
  );
}

const chargeIcon: Record<string, typeof Stamp01Icon> = {
  pos: CreditCardPosIcon,
  sms: Message01Icon,
  stamp: Stamp01Icon,
  nip: MoneyExchange01Icon,
  maint: SecurityCheckIcon,
};

function Kpi({
  label,
  value,
  sub,
  mark,
  divider,
  subCls = "",
  valueCls = "",
}: {
  label: string;
  value: string;
  sub: string;
  mark?: string;
  divider?: boolean;
  subCls?: string;
  valueCls?: string;
}) {
  return (
    <div className={`min-w-0 bg-surface px-4 py-5 sm:px-5 sm:py-6 ${divider ? "" : ""}`}>
      <p className="t-small flex items-center gap-2 text-fg-2">
        {mark && <span className="h-3.5 w-[3px] rounded-full" style={{ background: mark }} />}
        {label}
      </p>
      <p key={value} className={`fade-in t-display mt-2 tnum ${valueCls}`}>{value}</p>
      <p className={`t-caption mt-2 truncate tracking-[-0.01em] ${subCls || "text-fg-2"}`} title={sub}>{sub}</p>
    </div>
  );
}

function LeftOut({
  icon,
  tone,
  title,
  sub,
  value,
}: {
  icon: typeof Cancel01Icon;
  tone: "success" | "info" | "danger";
  title: string;
  sub: string;
  value: number;
}) {
  const cls = { success: "text-success", info: "text-info", danger: "text-danger" }[tone];
  return (
    <li className="flex items-center gap-3 py-2">
      <span className="grid size-8 place-items-center rounded-full bg-subtle">
        <Icon icon={icon} size={16} className={cls} />
      </span>
      <div className="flex-1">
        <p className="t-small font-medium">{title}</p>
        <p className="t-caption text-fg-2">{sub}</p>
      </div>
      <span className="t-small tnum text-fg-2">{naira(value)}</span>
    </li>
  );
}

/* ---------- Payday curve: single-series step line ---------- */

const W = 1110;
const H = 230;
const PAD = { l: 70, r: 10, t: 16, b: 30 };
const Y_MAX = 600000;

function PaydayCurve({ period, stmt }: { period: Period; stmt: 1 | 2 }) {
  const c = useMemo(() => curve(period, stmt), [period, stmt]);
  const [hover, setHover] = useState<{ x: number; y: number; b: number; t: number } | null>(null);
  const t0 = c.points[0].t;
  const t1 = c.points[c.points.length - 1].t + 86400000;
  const x = (t: number) => PAD.l + ((t - t0) / (t1 - t0)) * (W - PAD.l - PAD.r);
  const y = (b: number) => PAD.t + (1 - Math.min(b, Y_MAX) / Y_MAX) * (H - PAD.t - PAD.b);

  let d = `M ${x(c.points[0].t)} ${y(c.points[0].b)}`;
  for (let i = 1; i < c.points.length; i++) d += ` H ${x(c.points[i].t)} V ${y(c.points[i].b)}`;
  d += ` H ${x(t1)}`;

  const fmtDay = (t: number) => new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  const D = (s: string) => new Date(s).getTime();
  const ticks: { label: string; t: number }[] =
    period !== "all"
      ? [
          { label: fmtDay(t0 + 1), t: t0 },
          { label: fmtDay(t1 - 86400000), t: t1 },
        ]
      : stmt === 1
        ? [
            { label: "1 Sep", t: t0 },
            { label: "1 Oct", t: D("2026-10-01") },
            { label: "1 Nov", t: D("2026-11-01") },
            { label: "30 Nov", t: t1 },
          ]
        : [
            { label: "1 Dec", t: t0 },
            { label: "1 Jan", t: D("2027-01-01") },
            { label: "31 Jan", t: t1 },
          ];

  function onMove(e: React.MouseEvent<SVGSVGElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * W;
    const t = t0 + ((px - PAD.l) / (W - PAD.l - PAD.r)) * (t1 - t0);
    let pt = c.points[0];
    for (const q of c.points) if (q.t <= t) pt = q;
    if (px < PAD.l || px > W - PAD.r) return setHover(null);
    setHover({ x: px, y: y(pt.b), b: pt.b, t });
  }

  return (
    <section className="mt-6 rounded-xl border border-hairline bg-surface p-5 sm:p-6">
      <h2 className="t-body font-medium">Your payday curve</h2>
      <p className="t-caption mt-0.5 text-fg-2">
        {stmt === 2
          ? `December’s spending left January tight: your balance fell to ${naira(c.low.b)} two days before payday.`
          : "About 40% of each salary is gone within 10 days of payday. Your balance is lowest just before the 25th."}
      </p>
      <div className="-mx-5 overflow-x-auto px-5 sm:mx-0 sm:px-0">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="mt-5 w-full min-w-[640px] overflow-visible"
        role="img"
        aria-label={`Balance over time. Lowest ${naira(c.low.b)} on ${c.low.date}.`}
        onMouseMove={onMove}
        onMouseLeave={() => setHover(null)}
      >
        {[0, 200000, 400000, 600000].map((v) => (
          <g key={v}>
            <line x1={PAD.l} x2={W - PAD.r} y1={y(v)} y2={y(v)} stroke="var(--border-hairline)" />
            <text x={0} y={y(v) + 4} className="fill-[var(--text-secondary)] text-[13px]">
              ₦{v / 1000 ? `${v / 1000}k` : "0"}
            </text>
          </g>
        ))}
        {c.paydays.map((pd) => (
          <g key={pd.date}>
            <line x1={x(pd.t)} x2={x(pd.t)} y1={PAD.t} y2={H - PAD.b} stroke="var(--border-strong)" />
            <text
              x={x(pd.t) > W - 160 ? x(pd.t) - 6 : x(pd.t) + 6}
              y={PAD.t + 12}
              textAnchor={x(pd.t) > W - 160 ? "end" : "start"}
              className="fill-[var(--text-secondary)] text-[13px]"
            >
              Payday {pd.date.slice(0, 2).replace(/^0/, "")} {pd.date.slice(3, 6)}
            </text>
          </g>
        ))}
        <path d={d} fill="none" stroke="var(--primary)" strokeWidth={2} strokeLinejoin="round" />
        <circle cx={x(c.low.t)} cy={y(c.low.b)} r={4} fill="var(--bg-surface)" stroke="var(--primary)" strokeWidth={1.5} />
        {!hover && (
          <g transform={`translate(${x(c.low.t)}, ${y(c.low.b) - 30})`}>
            <rect x={-82} y={-12} width={164} height={24} rx={6} fill="var(--bg-inverse)" />
            <text textAnchor="middle" y={4} className="fill-[var(--text-inverse)] text-[12px]">
              Lowest · {naira(c.low.b)} · {c.low.date.slice(0, 2).replace(/^0/, "")} {c.low.date.slice(3, 6)}
            </text>
          </g>
        )}
        {hover && (
          <g>
            <line x1={hover.x} x2={hover.x} y1={PAD.t} y2={H - PAD.b} stroke="var(--text-tertiary)" strokeDasharray="3 3" />
            <circle cx={hover.x} cy={hover.y} r={4} fill="var(--primary)" />
            <g transform={`translate(${Math.min(Math.max(hover.x, PAD.l + 70), W - 80)}, ${Math.max(hover.y - 30, 14)})`}>
              <rect x={-74} y={-12} width={148} height={24} rx={6} fill="var(--bg-inverse)" />
              <text textAnchor="middle" y={4} className="fill-[var(--text-inverse)] text-[12px]">
                {fmtDay(hover.t)} · {naira(hover.b)}
              </text>
            </g>
          </g>
        )}
        {ticks.map((t, i) => (
          <text
            key={i}
            x={x(t.t)}
            y={H - 6}
            textAnchor={i === 0 ? "start" : i === ticks.length - 1 ? "end" : "middle"}
            className="fill-[var(--text-secondary)] text-[13px]"
          >
            {t.label}
          </text>
        ))}
      </svg>
      </div>
    </section>
  );
}

function Insight2({ session }: { session: Session }) {
  const dec = buildPulse(session, "Dec", 2);
  const jan = buildPulse(session, "Jan", 2);
  const cat = (p: ReturnType<typeof buildPulse>, n: string) => p.categories.find((c) => c.name === n)?.value ?? 0;
  const mumExtra = cat(dec, "Family support") - 30000;
  return (
    <section className="mt-6 flex items-center gap-6 rounded-xl bg-insight px-5 py-5 sm:px-6 sm:py-6">
      <div className="flex-1">
        <p className="t-caption text-fg-2 uppercase">What stands out</p>
        <p className="t-heading mt-2">December cost {naira(dec.moneyOut)}, your most expensive month so far.</p>
        <p className="t-small mt-2 max-w-[680px] text-fg-2">
          Travel ({naira(cat(dec, "Travel"))}), gifts ({naira(cat(dec, "Gifts"))}) and an extra {naira(mumExtra)} to your mum.
          January was back to normal at {naira(jan.moneyOut)}.
        </p>
      </div>
      <Image src="/insight.png" alt="" width={203} height={96} className="hidden md:block" />
    </section>
  );
}

function SinceLast({ now, prev }: { now: ReturnType<typeof buildPulse>; prev: ReturnType<typeof buildPulse> }) {
  const cat = (p: ReturnType<typeof buildPulse>, n: string) => p.categories.find((c) => c.name === n)?.value ?? 0;
  const pctCh = (a: number, b: number) => Math.round(((b - a) / a) * 100);
  const rows = [
    { label: "Money out, per month", a: prev.moneyOut / 3, b: now.moneyOut / 2, kind: "pct" as const, bad: true },
    { label: "Food delivery, per month", a: cat(prev, "Food delivery") / 3, b: cat(now, "Food delivery") / 2, kind: "pct" as const, bad: true },
    { label: "Gifts", a: cat(prev, "Gifts"), b: cat(now, "Gifts"), kind: "abs" as const, bad: true },
    { label: "Small charges, per month", a: Math.floor(prev.charges.total / 3), b: Math.floor(now.charges.total / 2), kind: "pct" as const, bad: false },
  ];
  return (
    <section className="rounded-xl border border-hairline bg-surface p-5 sm:p-6">
      <div className="flex items-baseline justify-between">
        <h2 className="t-body font-medium">Since your last statement</h2>
        <span className="t-caption text-fg-2">vs Sep – Nov</span>
      </div>
      <ul className="mt-3 space-y-1">
        {rows.map((r) => {
          const up = r.b > r.a;
          const change = r.kind === "pct" ? `${up ? "+" : ""}${pctCh(r.a, r.b)}%` : `${up ? "+" : "−"}${naira(Math.abs(r.b - r.a))}`;
          const big = r.bad && up && (r.kind === "abs" || pctCh(r.a, r.b) >= 10);
          return (
            <li key={r.label} className="flex items-center gap-3 py-2">
              <span className="grid size-8 place-items-center rounded-full bg-subtle">
                <Icon icon={up ? ArrowUp02Icon : ArrowDown02Icon} size={16} className={big ? "text-danger" : "text-fg-2"} />
              </span>
              <div className="flex-1">
                <p className="t-small font-medium">{r.label}</p>
                <p className="t-caption text-fg-2 tnum">
                  {naira(Math.round(r.a))} → {naira(Math.round(r.b))}
                </p>
              </div>
              <span className={`t-small font-medium tnum ${big ? "text-danger" : "text-fg-2"}`}>{change}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
