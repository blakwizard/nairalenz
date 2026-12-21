"use client";

import { ArrowRight02Icon, CheckmarkCircle02Icon, RefreshIcon } from "@hugeicons/core-free-icons";
import { useEffect } from "react";
import { ReturningFirstRead } from "./returning";
import { Avatar } from "@/components/avatar";
import { DemoStates, FlowHeader, Page, naira } from "@/components/flow";
import { Button, ButtonLink, Icon } from "@/components/ui";
import { questions, selfTransfers } from "@/data/clarify";
import { resetSession, setSession, useSession } from "@/lib/session";

const selfTotal = selfTransfers.reduce((s, r) => s + r.debit, 0); // ₦180,000

export default function FirstRead() {
  const session = useSession();
  return (
    <>
      <ResetOnQuery />
      {session.stmt === 2 ? <ReturningFirstRead /> : <FirstTimeRead />}
    </>
  );
}

function FirstTimeRead() {
  const session = useSession();
  const answered = Object.keys(session.answers).length;

  return (
    <Page>
      <FlowHeader step="Step 3 of 3 · Clarify" back={false} />
      <main className="flex flex-1 justify-center px-4 py-10 sm:px-6 sm:py-16">
        <div className="stagger w-full max-w-[800px]">
          <h1 className="t-display">Here’s what we found, Tobi.</h1>
          <p className="t-lead mt-2 text-fg-2">GTBank · Tobiloba Grace Adeleke ····4417 · 1 Sep – 30 Nov 2026</p>

          {/* Stat strip */}
          <div className="mt-7 grid overflow-hidden rounded-2xl border border-hairline md:grid-cols-3">
            <Stat label="Transactions read" value="151" sub="Every line on 6 pages" />
            <Stat label="Sorted for you" value="125" sub="Food, transport, airtime, charges and more" divider />
            <div className="bg-pending-bg p-5 text-pending">
              <p className="t-small">Need a quick answer</p>
              <p className="t-title mt-2 tnum">23</p>
              <p className="t-small mt-2">₦700,500 in and out, across 5 questions</p>
            </div>
          </div>

          {/* Is this you? */}
          <div className="mt-6 rounded-xl border border-primary p-5">
            <p className="t-caption text-fg-2 uppercase">First, one quick check</p>
            <div className="mt-4 flex gap-3 sm:gap-4">
              <Avatar initials="TA" tone="info" />
              <div className="flex-1">
                <p className="t-body font-medium">Is ADELEKE TOBILOBA GRACE at Kuda your own account?</p>
                <p className="t-small mt-1 text-fg-2">
                  3 transfers · ₦60,000 on the 26th of each month · {naira(selfTotal)} in total. Same name as on this
                  statement, in a different order.
                </p>
              </div>
            </div>
            {session.self ? (
              <div className="mt-4 flex items-center gap-3 rounded-lg bg-success-bg px-4 py-3 text-success">
                <Icon icon={CheckmarkCircle02Icon} size={18} className="text-success" />
                <span className="t-small flex-1">
                  {session.self === "mine"
                    ? `Got it. Your Kuda account is left out of spending. ${naira(selfTotal)} didn’t leave you.`
                    : `Got it. We’ll count the ${naira(selfTotal)} as money sent to someone else.`}
                </span>
                <button
                  onClick={() => setSession((s) => ({ ...s, self: undefined }))}
                  className="t-small flex cursor-pointer items-center gap-1 font-medium"
                >
                  <Icon icon={RefreshIcon} size={14} className="text-success" />
                  Undo
                </button>
              </div>
            ) : (
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <Button className="h-10 px-5" onClick={() => setSession((s) => ({ ...s, self: "mine" }))}>
                  Yes, it’s mine
                </Button>
                <Button variant="outline" className="h-10 px-4" onClick={() => setSession((s) => ({ ...s, self: "someone" }))}>
                  No, someone else
                </Button>
                <span className="t-small text-fg-2">
                  If it’s yours, we leave it out of spending. The money didn’t leave you.
                </span>
              </div>
            )}
          </div>

          {/* Preview of the 5 questions */}
          <p className="t-caption mt-8 text-fg-2 uppercase">Then 5 questions, about a minute</p>
          <ul className="mt-2 border-t border-hairline">
            {questions.map((q) => (
              <li key={q.id} className="flex items-center gap-3 border-b border-hairline py-3.5">
                <Avatar initials={q.initials} tone={q.tone} size={32} />
                <div className="flex-1">
                  <p className="t-small font-medium">{q.who}</p>
                  <p className="t-caption text-fg-2">{firstReadMeta[q.id]}</p>
                </div>
                {session.answers[q.id] && session.answers[q.id] !== "skip" ? (
                  <span className="t-caption flex items-center gap-1 text-success">
                    <Icon icon={CheckmarkCircle02Icon} size={14} className="text-success" />
                    Answered
                  </span>
                ) : (
                  <span className="t-small tnum font-medium">{naira(q.total)}</span>
                )}
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-wrap items-center gap-4 sm:gap-6">
            <ButtonLink href="/clarify" size="lg">
              {answered > 0 && answered < 5 ? "Continue the questions" : "Answer 5 quick questions"}
              <Icon icon={ArrowRight02Icon} size={18} className="text-on-primary" />
            </ButtonLink>
            <ButtonLink href="/pulse?state=unclear" variant="ghost" size="lg" className="text-fg">
              Skip to my insights
            </ButtonLink>
          </div>
        </div>
      </main>
      <DemoStates
        current="fresh"
        states={[{ key: "reset", label: "Reset answers (start over)", href: "/first-read?reset=1" }]}
      />
    </Page>
  );
}

const firstReadMeta: Record<string, string> = {
  chidi: "₦45,000 on the 3rd · every month",
  bolanle: "₦10,000 every week · 12 times",
  mummy: "₦30,000 monthly · note says “MUMMY”",
  emeka: "₦150,000 in on 14 Oct, out on 15 Oct",
  kemi: "3 payments in · Sep to Nov",
};

function Stat({ label, value, sub, divider }: { label: string; value: string; sub: string; divider?: boolean }) {
  return (
    <div className={`p-5 ${divider ? "md:border-x md:border-hairline" : ""}`}>
      <p className="t-small text-fg-2">{label}</p>
      <p className="t-title mt-2 tnum">{value}</p>
      <p className="t-small mt-2 text-fg-2">{sub}</p>
    </div>
  );
}

function ResetOnQuery() {
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("reset") === "1") {
      resetSession();
      window.history.replaceState(null, "", "/first-read");
    }
  }, []);
  return null;
}
