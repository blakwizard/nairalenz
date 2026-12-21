"use client";

import {
  ArrowRight02Icon,
  CheckmarkCircle02Icon,
  HelpCircleIcon,
  RefreshIcon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { useMemo, useState } from "react";
import { Avatar } from "@/components/avatar";
import { DemoStates, FlowHeader, Page, naira } from "@/components/flow";
import { ButtonLink, Icon } from "@/components/ui";
import { UNCLEAR_START, questions as questions1, questions2, railAnswer, remembered, type Question } from "@/data/clarify";
import { statement2 } from "@/data/statement2";
import { setSession, useSession } from "@/lib/session";

const answeredReal = (a?: string) => !!a && a !== "skip";

// Second statement: clarity is measured against all money in and out (₦1,927,012).
const BASE2 = statement2.reduce((a, r) => a + r.debit + r.credit, 0);

export default function Clarify() {
  const session = useSession();
  const { answers } = session;
  const returning = session.stmt === 2;
  const questions = returning ? questions2 : questions1;
  const [last, setLast] = useState<{ id: string; answer: string } | null>(null);

  const idx = questions.findIndex((q) => !(q.id in answers));
  const done = idx === -1;
  const q = done ? null : questions[idx];

  const settled = questions.reduce((s, x) => s + (answeredReal(answers[x.id]) ? x.settles : 0), 0);
  const unclearStart = returning ? 75000 : UNCLEAR_START;
  const pct = returning
    ? Math.floor(((BASE2 - (unclearStart - settled)) / BASE2) * 100)
    : Math.round((settled / UNCLEAR_START) * 100);

  function answer(question: Question, a: string) {
    setSession((s) => ({
      ...s,
      answers: { ...s.answers, [question.id]: a },
      remember: { ...s.remember, [question.id]: s.remember[question.id] ?? (question.remember && !question.rememberOff) },
    }));
    setLast(a === "skip" ? null : { id: question.id, answer: a });
  }

  function undo() {
    if (!last) return;
    setSession((s) => {
      const answers = { ...s.answers };
      delete answers[last.id];
      return { ...s, answers };
    });
    setLast(null);
  }

  const lastQ = last ? questions.find((x) => x.id === last.id) : null;

  return (
    <Page>
      <FlowHeader
        step={done ? "Step 3 of 3 · Clarify" : returning ? "Clarify · 1 new question" : `Step 3 of 3 · Clarify · Question ${idx + 1} of 5`}
        back="/first-read"
        backLabel={returning ? "Back to first read" : "Back to summary"}
      />
      <main className="flex flex-1 items-center justify-center px-4 py-8 sm:px-6 sm:py-16">
        <div className="grid w-full max-w-[1100px] min-w-0 grid-cols-[minmax(0,1fr)] items-start gap-4 md:grid-cols-[320px_minmax(0,1fr)] md:gap-8">
          <Rail answers={answers} current={q?.id} pct={pct} remaining={unclearStart - settled} questions={questions} returning={returning} />

          <div>
            {lastQ && last && !done && (
              <div key={last.id} className="pop-in mb-4 flex items-center gap-2.5 rounded-xl bg-success-bg px-4 py-3 text-success">
                <Icon icon={CheckmarkCircle02Icon} size={18} className="text-success" />
                <span className="t-small flex-1">
                  {lastQ.kind === "passon"
                    ? `${lastQ.who} → ${lastQ.doneTag(last.answer)}`
                    : `${lastQ.who.split(",")[0]} → ${last.answer} · ${lastQ.lines.length} payments labelled`}
                </span>
                <button onClick={undo} className="t-small flex cursor-pointer items-center gap-1 font-medium">
                  <Icon icon={RefreshIcon} size={14} className="text-success" />
                  Undo
                </button>
              </div>
            )}

            {done ? (
              <AllClear answers={answers} questions={questions} returning={returning} />
            ) : (
              q && (
                <QuestionCard
                  key={q.id}
                  q={q}
                  remember={session.remember[q.id] ?? (q.remember && !q.rememberOff)}
                  onRemember={(v) => setSession((s) => ({ ...s, remember: { ...s.remember, [q.id]: v } }))}
                  onAnswer={(a) => answer(q, a)}
                />
              )
            )}
            {!done && q && <p className="t-small mt-4 text-fg-2">{q.effect}</p>}
          </div>
        </div>
      </main>
      <DemoStates
        current={done ? "done" : `q${idx + 1}`}
        states={[
          ...(returning ? [] : [{ key: "reset", label: "Start the questions over", href: "/first-read?reset=1" }]),
          { key: "pulse", label: "Skip to insights (unclear)", href: "/pulse?state=unclear" },
        ]}
      />
    </Page>
  );
}

function Rail({
  answers,
  current,
  pct,
  remaining,
  questions,
  returning,
}: {
  answers: Record<string, string>;
  current?: string;
  pct: number;
  remaining: number;
  questions: Question[];
  returning: boolean;
}) {
  const complete = pct === 100;
  return (
    <aside className="rounded-2xl bg-hover p-5 dark:bg-surface">
      <p className="t-caption text-fg-3 uppercase">Your picture</p>
      <p className="t-title mt-2 tnum">{pct}% clear</p>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-hairline">
        <div
          className={`bar h-full rounded-full ${complete ? "bg-success-solid" : "bg-primary"}`}
          style={{ clipPath: `inset(0 ${100 - pct}% 0 0 round 999px)` }}
        />
      </div>
      <p className="t-small mt-3 text-fg-2">
        {complete ? "Every naira is explained" : `${naira(remaining)} still unclear`}
      </p>

      <ol className="mt-5 hidden space-y-1.5 md:block">
        {questions.map((x) => {
          const a = answers[x.id];
          const isCurrent = x.id === current;
          if (a)
            return (
              <li key={x.id} className="flex items-center gap-3 px-2.5 py-2.5">
                <Icon icon={CheckmarkCircle02Icon} size={20} className={a === "skip" ? "text-fg-3" : "text-fg"} />
                <div>
                  <p className="t-small font-medium">{x.who}</p>
                  <p className="t-caption text-fg-2">→ {a === "skip" ? "Skipped" : railAnswer(x, a)}</p>
                </div>
              </li>
            );
          return (
            <li
              key={x.id}
              className={`flex items-center gap-3 rounded-xl px-2.5 py-2.5 ${
                isCurrent ? "border border-primary bg-surface" : "border border-transparent"
              }`}
            >
              <Avatar initials={x.initials} tone={x.tone} size={32} />
              <div>
                <p className={`t-small ${isCurrent ? "font-medium" : "text-fg-2"}`}>{x.who}</p>
                <p className="t-caption tnum text-fg-2">{naira(x.total)}</p>
              </div>
            </li>
          );
        })}
        {returning &&
          remembered.filter((r) => r.id !== "self").map((r) => (
            <li key={r.id} className="flex items-center gap-3 px-2.5 py-2.5 opacity-60">
              <Avatar initials={r.initials} tone={r.tone} size={32} />
              <div>
                <p className="t-small text-fg-2">{r.who}</p>
                <p className="t-caption text-fg-2">{r.tag} · remembered</p>
              </div>
            </li>
          ))}
      </ol>
    </aside>
  );
}

function QuestionCard({
  q,
  remember,
  onRemember,
  onAnswer,
}: {
  q: Question;
  remember: boolean;
  onRemember: (v: boolean) => void;
  onAnswer: (a: string) => void;
}) {
  const [showAll, setShowAll] = useState(false);
  const lines = showAll ? q.lines : q.lines.slice(0, 3);
  const more = q.lines.length - 3;
  const options = useMemo(() => q.options, [q]);

  return (
    <section className="page-enter min-w-0 rounded-2xl border border-hairline bg-surface p-5 sm:p-7">
      <div className="flex items-center gap-3 sm:gap-4">
        <Avatar initials={q.initials} tone={q.tone} size={48} />
        <div className="flex-1">
          <h1 className="t-heading">{q.who}</h1>
          <p className="t-small text-fg-2">{q.pattern}</p>
        </div>
        <p className="t-heading tnum">{naira(q.total)}</p>
      </div>

      <div className="mt-6 rounded-xl bg-hover px-4 dark:bg-subtle">
        {lines.map((r) => (
          <div key={r.date + r.narration} className="t-mono flex flex-wrap gap-x-4 gap-y-1 border-b border-hairline py-3.5 last:border-b-0">
            <span className="text-fg-3">{r.date}</span>
            <span className="order-last min-w-0 basis-full truncate text-fg-2 sm:order-none sm:basis-0 sm:flex-1">{r.narration}</span>
            <span className="ml-auto tnum text-fg sm:ml-0">
              {r.credit ? "+" : "−"}
              {naira(r.credit || r.debit, 2)}
            </span>
          </div>
        ))}
        {more > 0 && !showAll && (
          <button onClick={() => setShowAll(true)} className="t-caption w-full cursor-pointer py-3 text-left text-fg-2 underline underline-offset-2">
            + {more} more weekly payments, same amount
          </button>
        )}
      </div>

      <h2 className="t-heading mt-7">{q.ask}</h2>
      {q.kind === "passon" && (
        <p className="t-small mt-2 text-fg-2">
          Money came in from Emeka and went to Samuel the next day, same amount. If you just passed it on, we’ll leave
          both out, so it doesn’t count as your income or your spending.
        </p>
      )}
      {q.hint && <p className="t-small mt-3 text-fg-2">{q.hint}</p>}
      {q.guess && (
        <p className="t-small mt-2 flex items-center gap-2 text-fg-2">
          <Icon icon={HelpCircleIcon} size={16} />
          {q.guess.reason}
        </p>
      )}
      <div className="mt-4 flex flex-wrap gap-2">
        {options.map((o) => {
          const suggested = q.guess?.option === o;
          return (
            <button
              key={o}
              onClick={() => onAnswer(o)}
              className={`t-body h-10 cursor-pointer rounded-full px-4 transition-colors ${
                suggested
                  ? "bg-primary text-on-primary hover:bg-primary-hover"
                  : "border border-strong hover:border-primary hover:bg-hover"
              }`}
            >
              {o}
            </button>
          );
        })}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-hairline pt-5">
        {q.remember ? (
          <label className="t-small flex min-w-[200px] flex-1 cursor-pointer items-center gap-2.5">
            <input type="checkbox" checked={remember} onChange={(e) => onRemember(e.target.checked)} className="peer sr-only" />
            <span className="grid size-[18px] place-items-center rounded-[4px] border border-strong peer-checked:border-primary peer-checked:bg-primary peer-focus-visible:outline-2 peer-focus-visible:outline-primary">
              {remember && <Icon icon={Tick02Icon} size={13} strokeWidth={2.5} className="text-on-primary" />}
            </span>
            Remember {q.short} for next time
          </label>
        ) : (
          <span className="flex-1" />
        )}
        <button onClick={() => onAnswer("skip")} className="t-small cursor-pointer text-fg-2 hover:text-fg">
          Not sure, skip
        </button>
      </div>
    </section>
  );
}

function AllClear({ answers, questions, returning }: { answers: Record<string, string>; questions: Question[]; returning: boolean }) {
  const skipped = questions.filter((x) => answers[x.id] === "skip");
  const labelled = questions.filter((x) => answeredReal(answers[x.id])).reduce((s, x) => s + x.lines.length, 0);
  const allClear = skipped.length === 0;
  const unclear = skipped.reduce((s, x) => s + x.settles, 0);
  return (
    <section className="page-enter min-w-0 rounded-2xl border border-hairline bg-surface p-5 sm:p-7">
      <div className="flex items-center gap-4">
        <span className={`grid size-12 place-items-center rounded-full ${allClear ? "bg-success-bg" : "bg-subtle"}`}>
          <Icon icon={CheckmarkCircle02Icon} size={24} className={allClear ? "text-success" : "text-fg"} />
        </span>
        <div>
          <h1 className="t-title">{allClear ? "All clear. Every naira is explained." : "Done for now."}</h1>
          <p className="t-small text-fg-2">
            {allClear
              ? returning
                ? "1 answer, plus 16 payments sorted from your saved labels."
                : `5 answers labelled ${labelled} payments. Here’s what you told us.`
              : `${naira(unclear)} is still unclear. It stays in its own bucket, nothing is guessed.`}
          </p>
        </div>
      </div>
      <ul className="mt-6">
        {returning &&
          remembered.map((r) => (
            <li key={r.id} className="flex items-center gap-3 border-t border-hairline py-3.5">
              <Avatar initials={r.initials} tone={r.tone} size={28} />
              <span className="t-small flex-1 font-medium">{r.who}</span>
              <span className="t-caption rounded-md bg-subtle px-2 py-0.5">{r.tag}</span>
              <span className="t-small hidden w-44 text-right tnum text-fg-2 sm:block">{r.meta}</span>
            </li>
          ))}
        {questions.map((x) => {
          const a = answers[x.id];
          return (
            <li key={x.id} className="flex items-center gap-3 border-t border-hairline py-3.5">
              <Avatar initials={x.initials} tone={x.tone} size={28} />
              <span className="t-small flex-1 font-medium">{x.who}</span>
              <span className="t-caption rounded-md bg-subtle px-2 py-0.5">{a === "skip" ? "Skipped" : x.doneTag(a)}</span>
              <span className="t-small hidden w-44 text-right tnum text-fg-2 sm:block">{x.doneMeta}</span>
            </li>
          );
        })}
      </ul>
      <div className="mt-6 flex flex-wrap items-center gap-4">
        <ButtonLink href={allClear ? "/pulse" : "/pulse?state=unclear"} size="lg">
          See my Money Pulse
          <Icon icon={ArrowRight02Icon} size={18} className="text-on-primary" />
        </ButtonLink>
        <span className="t-small text-fg-2">You can change any answer later.</span>
      </div>
    </section>
  );
}
