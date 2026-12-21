"use client";

import { ArrowRight02Icon, CheckmarkCircle02Icon } from "@hugeicons/core-free-icons";
import { Avatar } from "@/components/avatar";
import { DemoStates, FlowHeader, Page } from "@/components/flow";
import { ButtonLink, Icon } from "@/components/ui";
import { remembered } from "@/data/clarify";
import { useSession } from "@/lib/session";

/** 11b · Returning first read: saved labels did the work, one new person to ask about. */
export function ReturningFirstRead() {
  const s = useSession();
  const ngozi = s.answers.ngozi;
  const answered = !!ngozi && ngozi !== "skip";
  return (
    <Page>
      <FlowHeader step="Step 3 of 3 · Clarify" back={false} />
      <main className="flex flex-1 justify-center px-4 py-10 sm:px-6 sm:py-16">
        <div className="stagger w-full max-w-[800px]">
          <h1 className="t-display">Welcome back, Tobi. Your labels did the work.</h1>
          <p className="t-lead mt-2 text-fg-2">Second statement · GTBank ····4417 · 1 Dec 2026 – 31 Jan 2027</p>

          <div className="mt-7 grid overflow-hidden rounded-2xl border border-hairline md:grid-cols-3">
            <div className="p-5">
              <p className="t-small text-fg-2">Transactions read</p>
              <p className="t-title mt-2 tnum">104</p>
              <p className="t-small mt-2 text-fg-2">Every line on 4 pages</p>
            </div>
            <div className="p-5 md:border-x md:border-hairline">
              <p className="t-small text-fg-2">Sorted from your labels</p>
              <p className="t-title mt-2 tnum">16</p>
              <p className="t-small mt-2 text-fg-2">Chidi, Bolanle, Mummy, Kemi and your Kuda account</p>
            </div>
            <div className={`p-5 ${answered ? "bg-success-bg text-success" : "bg-pending-bg text-pending"}`}>
              <p className="t-small">{answered ? "All answered" : "Need a quick answer"}</p>
              <p className="t-title mt-2 tnum">{answered ? 0 : 1}</p>
              <p className="t-small mt-2">₦75,000 · 1 question · 87 more sorted as usual</p>
            </div>
          </div>

          <p className="t-caption mt-8 text-fg-2 uppercase">Sorted from your saved labels</p>
          <ul className="mt-2 border-t border-hairline">
            {remembered.map((r) => (
              <li key={r.id} className="flex items-center gap-3 border-b border-hairline py-3">
                <Icon icon={CheckmarkCircle02Icon} size={18} className="text-fg" />
                <Avatar initials={r.initials} tone={r.tone} size={28} />
                <span className="t-small flex-1 font-medium">{r.who}</span>
                <span className="t-caption rounded-md bg-subtle px-2 py-0.5">{r.tag}</span>
                <span className="t-small hidden w-48 text-right tnum text-fg-2 sm:block">{r.meta}</span>
              </li>
            ))}
          </ul>

          <p className="t-caption mt-6 text-fg-2 uppercase">One new person</p>
          <div className={`mt-2 flex items-center gap-3 rounded-xl border p-4 ${answered ? "border-hairline" : "border-primary"}`}>
            <Avatar initials="NO" tone="warning" size={32} />
            <div className="flex-1">
              <p className="t-small font-medium">Ngozi Chiamaka Okeke</p>
              <p className="t-caption text-fg-2">₦75,000 once · 24 Dec · note says “XMAS”</p>
            </div>
            {answered ? (
              <span className="t-caption flex items-center gap-1 text-success">
                <Icon icon={CheckmarkCircle02Icon} size={14} className="text-success" />
                {ngozi}
              </span>
            ) : (
              <span className="t-small font-medium tnum">₦75,000</span>
            )}
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-4 sm:gap-6">
            {answered ? (
              <ButtonLink href="/pulse" size="lg">
                See my Money Pulse
                <Icon icon={ArrowRight02Icon} size={18} className="text-on-primary" />
              </ButtonLink>
            ) : (
              <>
                <ButtonLink href="/clarify" size="lg">
                  Answer 1 quick question
                  <Icon icon={ArrowRight02Icon} size={18} className="text-on-primary" />
                </ButtonLink>
                <ButtonLink href="/pulse" variant="ghost" size="lg" className="text-fg">
                  Skip to my insights
                </ButtonLink>
              </>
            )}
          </div>
        </div>
      </main>
      <DemoStates
        current="returning"
        states={[
          { key: "first", label: "Switch to first-time user", href: "/first-read?reset=1" },
          { key: "signin", label: "Sign in again", href: "/sign-in" },
        ]}
      />
    </Page>
  );
}
