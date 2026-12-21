"use client";

import {
  AlertCircleIcon,
  ArrowRight02Icon,
  Cancel01Icon,
  CheckmarkCircle02Icon,
  File01Icon,
  Image01Icon,
  RefreshIcon,
  Shield01Icon,
} from "@hugeicons/core-free-icons";
import { useEffect, useMemo, useState } from "react";
import { DemoStates, FlowHeader, Page } from "@/components/flow";
import { ButtonLink, Icon } from "@/components/ui";
import { statement1 } from "@/data/statement1";
import { statements } from "@/data/statements";
import { useSession } from "@/lib/session";

const pickFirst = (re: RegExp) => statement1.find((r) => re.test(r.narration))!;
const showcase = [
  /PAYSTACK\*CHOWDECK/,
  /^NIP CHARGE/,
  /^AIRTIME\/MTN/,
  /BOLT\.EU/,
  /CHIDI EZE/,
  /IKEDC PREPAID/,
].map(pickFirst);

// Timeline in ms. The real read takes about a minute; the demo runs it in ~8s.
const T = { open: 700, found: 1400, balances: 2300, namesEnd: 6300, sorted: 7100, deleted: 7900 };

function useClock(run: boolean) {
  const [t, setT] = useState(0);
  useEffect(() => {
    if (!run) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setT(T.deleted);
      return;
    }
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const e = now - start;
      setT(e);
      if (e < T.deleted) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run]);
  return t;
}

export function ReadView({ stopped }: { stopped: boolean }) {
  const t = useClock(!stopped);
  const stmt = useSession().stmt ?? 1;
  const st = statements[stmt];
  const data = st.rows;
  const TOTAL = data.length;
  const FILE = st.file;
  const lines = stopped
    ? 96
    : t < T.balances
      ? 0
      : Math.min(TOTAL, Math.round(((t - T.balances) / (T.namesEnd - T.balances)) * TOTAL));
  const done = !stopped && t >= T.deleted;
  const deletedAt = useMemo(
    () => new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [done],
  );

  type S = "done" | "active" | "todo" | "failed" | "skipped";
  const stp = (start: number, end: number): S => (t >= end ? "done" : t >= start ? "active" : "todo");
  const steps: { title: string; sub: string; s: S }[] = stopped
    ? [
        { title: "Opened your PDF", sub: "6 pages", s: "done" },
        { title: "Stopped on page 4 of 6", sub: "Got 96 lines from the other pages", s: "failed" },
        { title: "Check the balances", sub: "Skipped", s: "skipped" },
        { title: "Clean up names", sub: "Skipped", s: "skipped" },
        { title: "Sort into categories", sub: "Skipped", s: "skipped" },
        { title: "Deleted your statement", sub: `Done at ${deletedAt} · nothing kept`, s: "done" },
      ]
    : [
        { title: "Opened your PDF", sub: `${st.pages} pages`, s: stp(0, T.open) },
        { title: t >= T.found ? `Found ${TOTAL} transactions` : "Finding transactions", sub: t >= T.found ? st.range : "Reading pages", s: stp(T.open, T.found) },
        { title: "Checked the balances", sub: "Opening to closing, every naira", s: stp(T.found, T.balances) },
        { title: "Cleaned up names", sub: `${lines} of ${TOTAL}`, s: stp(T.balances, T.namesEnd) },
        {
          title: "Sorted into categories",
          sub: t >= T.sorted ? (stmt === 2 ? "103 sorted, 16 from your labels · 1 needs a quick answer" : "125 sorted · 26 need a quick answer") : "Waiting",
          s: stp(T.namesEnd, T.sorted),
        },
        { title: "Deleted your statement", sub: t >= T.deleted ? `Statement deleted · ${deletedAt}` : "Waiting", s: stp(T.sorted, T.deleted) },
      ];

  // The six most recent lines read; when done, the six examples from the design.
  const shown = done ? (stmt === 1 ? showcase : data.slice(0, 6)) : lines === 0 ? [] : data.slice(Math.max(0, lines - 6), lines);

  return (
    <Page>
      <FlowHeader step="Step 2 of 3 · Read" back={false} />
      <main className="flex flex-1 items-center justify-center px-4 py-10 sm:px-6 sm:py-16">
        <div className="w-full max-w-[1040px]">
          <div className="flex flex-wrap items-end justify-between gap-4 sm:gap-6">
            <div className={done ? "relative pl-11" : ""}>
              {done && (
                <span className="absolute top-1.5 left-0 grid size-8 place-items-center rounded-full bg-success-bg">
                  <Icon icon={CheckmarkCircle02Icon} size={20} className="text-success" />
                </span>
              )}
              <h1 className="t-display">
                {stopped ? "We couldn’t finish reading" : done ? "All read. Your statement is gone." : "Reading your statement"}
              </h1>
              <p className="t-body mt-2 text-fg-2">
                {stopped
                  ? "One page of your statement is a picture, not text. Your file is already deleted."
                  : done
                    ? "We saved the transactions and deleted the file. Ready to check the balances."
                    : "This takes about a minute. You can watch it work."}
              </p>
            </div>
            <span
              className={`t-caption inline-flex max-w-full items-center gap-2 truncate rounded-full bg-subtle px-3 py-1.5 ${
                done || stopped ? "text-fg-3 line-through" : ""
              }`}
            >
              <Icon icon={File01Icon} size={14} className="text-fg" />
              {FILE}
            </span>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-[320px_1fr]">
            <ol className="self-start rounded-2xl border border-hairline bg-surface px-4">
              {steps.map((s) => (
                <li key={s.title + s.s} className="flex gap-3 border-b border-hairline py-3.5 last:border-b-0">
                  <StepMark s={s.s} green={s.title.startsWith("Deleted") && s.s === "done" && !stopped} />
                  <div>
                    <p className={`t-small font-medium ${s.s === "todo" || s.s === "skipped" ? "text-fg-3" : ""}`}>{s.title}</p>
                    <p
                      className={`t-caption tnum ${
                        s.s === "failed"
                          ? "text-danger"
                          : s.title.startsWith("Deleted") && s.s === "done"
                            ? "text-success"
                            : s.s === "todo" || s.s === "skipped"
                              ? "text-fg-3"
                              : "text-fg-2"
                      }`}
                    >
                      {s.title.startsWith("Deleted") && s.s === "done" && !stopped ? (
                        <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-success-bg px-2 py-0.5">
                          <Icon icon={Shield01Icon} size={12} className="text-success" />
                          {s.sub}
                        </span>
                      ) : (
                        s.sub
                      )}
                    </p>
                  </div>
                </li>
              ))}
            </ol>

            {stopped ? <WhyStopped /> : <Feed rows={shown} lines={lines} done={done} total={TOTAL} />}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            {stopped ? (
              <>
                <ButtonLink href="/upload" size="lg">
                  <Icon icon={RefreshIcon} size={18} className="text-on-primary" />
                  Upload a fresh copy
                </ButtonLink>
                <span className="t-small text-fg-2">Takes you back to upload. You won’t need to start over.</span>
              </>
            ) : done ? (
              <ButtonLink href="/check" size="lg">
                See the balance check
                <Icon icon={ArrowRight02Icon} size={18} className="text-on-primary" />
              </ButtonLink>
            ) : (
              <>
                <ButtonLink href="/upload" variant="outline">
                  <Icon icon={Cancel01Icon} size={16} className="text-fg" />
                  Stop and delete
                </ButtonLink>
                <span className="t-small text-fg-2">Stops reading and deletes the file right away.</span>
              </>
            )}
          </div>
        </div>
      </main>
      <DemoStates
        current={stopped ? "stopped" : "read"}
        states={[
          { key: "read", label: "Reading (replay)", href: "/read?r=" + Date.now() },
          { key: "stopped", label: "Stopped partway (scanned page)", href: "/read?state=stopped" },
        ]}
      />
    </Page>
  );
}

function StepMark({ s, green }: { s: "done" | "active" | "todo" | "failed" | "skipped"; green?: boolean }) {
  if (s === "done")
    return (
      <span className="pop-in mt-px shrink-0">
        <Icon icon={CheckmarkCircle02Icon} size={20} className={green ? "text-success" : "text-fg"} />
      </span>
    );
  if (s === "failed") return <Icon icon={AlertCircleIcon} size={20} className="mt-px shrink-0 text-danger" />;
  if (s === "active")
    return (
      <span className="mt-0.5 size-[18px] shrink-0 animate-spin rounded-full border-2 border-hairline border-t-primary" />
    );
  return <span className="mt-0.5 size-[18px] shrink-0 rounded-full border-[1.5px] border-strong" />;
}

function Feed({ rows, lines, done, total: TOTAL }: { rows: typeof statement1; lines: number; done: boolean; total: number }) {
  return (
    <div className="self-start rounded-2xl bg-subtle p-4">
      <div className="flex items-center gap-4 px-1 pb-3">
        <p className="t-label text-fg-3 uppercase">{done ? "What we read" : "Reading now"}</p>
        <p className="t-caption tnum text-fg-2">{done ? `${TOTAL} lines` : lines ? `Line ${lines} of ${TOTAL}` : "Opening…"}</p>
      </div>
      <ul className="h-[288px] overflow-hidden">
        {rows.map((r, i) => (
          <li
            key={r.date + r.narration + r.balance}
            style={{ opacity: i === 0 && rows.length === 6 && !done ? 0.45 : 1 }}
            className="flex h-12 animate-[rowin_.2s_ease-out] items-center gap-3 border-t border-hairline px-1"
          >
            <span className="t-mono hidden w-[42%] truncate text-fg-3 sm:block">{r.narration}</span>
            <Icon icon={ArrowRight02Icon} size={14} />
            <span className="t-small flex-1 truncate font-medium">
              {r.tag === "Needs you" ? r.name.split(" ").slice(0, 2).join(" ") : r.name}
            </span>
            <span
              className={`t-caption rounded-full px-2 py-0.5 ${
                r.tag === "Needs you" ? "bg-pending-bg text-pending" : "bg-surface text-fg-2"
              }`}
            >
              {r.tag}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function WhyStopped() {
  return (
    <div className="space-y-4 rounded-2xl bg-subtle p-5">
      <p className="t-label text-fg-3 uppercase">Why it stopped</p>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        {[1, 2, 3, 4, 5, 6].map((p) => (
          <div
            key={p}
            className={`flex flex-col items-center gap-1.5 rounded-lg border px-2 py-3 ${
              p === 4 ? "border-danger-solid bg-danger-bg" : "border-hairline bg-surface"
            }`}
          >
            {p === 4 ? (
              <Icon icon={Image01Icon} size={18} className="text-danger" />
            ) : (
              <span className="flex w-10 flex-col gap-1">
                <span className="h-[3px] rounded bg-strong" />
                <span className="h-[3px] rounded bg-strong" />
                <span className="h-[3px] w-2/3 rounded bg-strong" />
              </span>
            )}
            <span className={`t-caption ${p === 4 ? "text-danger" : "text-fg-2"}`}>Page {p}</span>
          </div>
        ))}
      </div>
      <p className="t-small">
        Page 4 has no text we can read. That usually happens when a statement is printed and scanned, screenshotted,
        or forwarded through WhatsApp.
      </p>
      <p className="t-small text-fg-2">
        We need every line to check that opening + money in − money out = closing, so we stopped instead of showing
        you half a picture.
      </p>
      <div className="border-t border-hairline pt-3.5">
        <p className="t-label text-fg-3 uppercase">What usually works</p>
        <p className="t-small mt-1">
          Download the statement again straight from your bank app or the bank’s email, then upload that file without
          opening or editing it.
        </p>
      </div>
    </div>
  );
}
