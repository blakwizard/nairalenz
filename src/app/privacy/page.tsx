"use client";

import {
  ArrowRight02Icon,
  Cancel01Icon,
  Delete02Icon,
  Shield01Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { useEffect, useState } from "react";
import { resetSession, useSession } from "@/lib/session";
import { FlowHeader, Page } from "@/components/flow";
import { ButtonLink, Icon } from "@/components/ui";

const never = [
  ["Your statement file", "The PDF, Excel or CSV is deleted right after reading"],
  ["Your PDF password", "Used once to unlock the file, never saved"],
  ["Your full account number", "We only keep the last 4 digits to tell accounts apart"],
];
const keep = [
  ["The transactions we read", "Date, cleaned name and amount for each line"],
  ["The labels you give us", "Like “Chidi = Rent”, only if you choose to save them"],
  ["Your spending summary", "The totals and charts you see at the end"],
];

export default function Declaration() {
  const [note, setNote] = useState(false);
  const session = useSession();
  // Starting from the declaration is the first-time path: drop any returning-user demo state.
  useEffect(() => {
    if (session.stmt === 2) resetSession();
  }, [session.stmt]);
  return (
    <Page>
      <FlowHeader back="/" />
      <main className="flex flex-1 items-center justify-center px-4 py-10 sm:px-6 sm:py-16">
        <div className="stagger w-full max-w-[800px] text-center">
          <div className="mx-auto grid size-14 place-items-center rounded-full bg-success-bg">
            <Icon icon={Shield01Icon} size={26} className="text-success" />
          </div>
          <h1 className="t-display mt-6">We read your statement, then delete it.</h1>
          <p className="t-body mt-3 text-fg-2">
            NairaLenz needs your statement for about a minute. Here’s exactly what happens to it.
          </p>

          <div className="mt-10 grid overflow-hidden rounded-2xl border border-hairline text-left md:grid-cols-2">
            <Column title="What we never keep" sub="Gone the moment reading finishes" items={never} tone="never" />
            <Column title="What we keep" sub="So your insights work, and your labels if you save them" items={keep} tone="keep" />
          </div>

          <ButtonLink href="/upload" size="lg" className="mt-10">
            Continue to upload
            <Icon icon={ArrowRight02Icon} size={18} className="text-on-primary" />
          </ButtonLink>
          <p className="t-caption mt-5 text-fg-2">
            No sign-up now. Saving your labels is optional, at the end.{" "}
            <button onClick={() => setNote(true)} className="cursor-pointer text-fg underline underline-offset-2">
              Read the full privacy note
            </button>
          </p>
        </div>
      </main>
      {note && <PrivacyNote onClose={() => setNote(false)} />}
    </Page>
  );
}

function Column({
  title,
  sub,
  items,
  tone,
}: {
  title: string;
  sub: string;
  items: string[][];
  tone: "never" | "keep";
}) {
  return (
    <div className={`p-6 ${tone === "never" ? "bg-hover md:border-r md:border-hairline" : "bg-surface"}`}>
      <p className="t-body font-medium">{title}</p>
      <p className="t-caption mt-0.5 text-fg-2">{sub}</p>
      <ul className="mt-5 space-y-4">
        {items.map(([h, s]) => (
          <li key={h} className="flex gap-3">
            <span
              className={`grid size-7 shrink-0 place-items-center rounded-full ${
                tone === "never" ? "" : "bg-info-bg"
              }`}
            >
              <Icon
                icon={tone === "never" ? Delete02Icon : Tick02Icon}
                size={tone === "never" ? 18 : 15}
                className={tone === "never" ? "text-fg" : "text-info"}
              />
            </span>
            <span>
              <span className="t-small block font-medium">{h}</span>
              <span className="t-caption block text-fg-2">{s}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function PrivacyNote({ onClose }: { onClose: () => void }) {
  return (
    <div className="backdrop-in fixed inset-0 z-50 grid place-items-center bg-black/30 p-6" onClick={onClose}>
      <div
        role="dialog"
        aria-label="Privacy note"
        onClick={(e) => e.stopPropagation()}
        className="modal-in w-full max-w-[520px] rounded-3xl bg-elevated p-8 text-left shadow-[0_16px_40px_rgba(0,0,0,.16)]"
      >
        <div className="flex items-start justify-between">
          <h2 className="t-title">Privacy note</h2>
          <button onClick={onClose} aria-label="Close" className="cursor-pointer">
            <Icon icon={Cancel01Icon} size={20} />
          </button>
        </div>
        <ul className="t-small mt-5 list-disc space-y-2.5 pl-5 text-fg-2">
          <li>Your statement is read once, then the file is deleted. We never store it.</li>
          <li>Your PDF password unlocks the file in memory and is cleared straight after.</li>
          <li>We keep the transactions we read so your insights work, tied to the last 4 digits of the account only.</li>
          <li>Your labels are only saved if you choose to, using a one-time code. No password to create.</li>
          <li>This demo runs entirely in your browser on sample data. Nothing is uploaded.</li>
        </ul>
      </div>
    </div>
  );
}
