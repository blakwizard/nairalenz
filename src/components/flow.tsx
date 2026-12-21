"use client";

import { ArrowLeft02Icon, Cancel01Icon, TestTube01Icon } from "@hugeicons/core-free-icons";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Brand, Icon } from "./ui";
import { ThemeToggle } from "./theme-toggle";

export const naira = (n: number, dp = 0) =>
  "₦" + n.toLocaleString("en-NG", { minimumFractionDigits: dp, maximumFractionDigits: dp });

/** Top bar used through the upload → read → check flow. */
export function FlowHeader({ step, back, backLabel = "Back" }: { step?: string; back?: string | false; backLabel?: string }) {
  const router = useRouter();
  return (
    <header className="mx-auto w-full max-w-[1200px] px-4 sm:px-6">
      <div className="grid h-20 grid-cols-[1fr_auto_1fr] items-center border-b border-hairline">
        <div>
          {back !== false && (
            <button
              onClick={() => (back ? router.push(back) : window.history.length > 1 ? router.back() : router.push("/"))}
              className="t-small inline-flex cursor-pointer items-center gap-2 rounded-lg py-2 pr-2 hover:text-fg-2"
            >
              <Icon icon={ArrowLeft02Icon} size={18} className="text-fg" />
              <span className="hidden sm:inline">{backLabel}</span>
            </button>
          )}
        </div>
        <Brand />
        <div className="flex items-center justify-end gap-3">
          {step && (
            <>
              <span className="t-small hidden text-fg-2 lg:inline">{step}</span>
              <span className="t-caption text-fg-2 tnum lg:hidden" aria-hidden>
                {/Step (\d) of (\d)/.test(step) ? step.replace(/.*Step (\d) of (\d).*/, "$1/$2") : ""}
              </span>
            </>
          )}
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}

export function Page({ children }: { children: ReactNode }) {
  return <div className="flex min-h-screen flex-col">{children}</div>;
}

/**
 * Demo-only: lets a visitor jump to the other states of the current screen
 * (errors, edge cases) without needing a real broken file.
 */
export function DemoStates({
  states,
  current,
}: {
  states: { key: string; label: string; href: string }[];
  current: string;
}) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return (
    <div className="fixed right-4 bottom-4 z-40 flex flex-col items-end gap-2 sm:right-5 sm:bottom-5">
      {open && (
        <div className="w-[min(18rem,calc(100vw-2rem))] rounded-2xl border border-hairline bg-elevated p-2 shadow-[0_12px_32px_rgba(0,0,0,.12)]">
          <div className="flex items-center justify-between px-2.5 pt-1.5 pb-2">
            <p className="t-label text-fg-3 uppercase">Demo · other states</p>
            <button onClick={() => setOpen(false)} aria-label="Close" className="cursor-pointer">
              <Icon icon={Cancel01Icon} size={16} />
            </button>
          </div>
          {states.map((s) => (
            <Link
              key={s.key}
              href={s.href}
              onClick={() => setOpen(false)}
              className={`t-small flex items-center justify-between rounded-lg px-2.5 py-2 hover:bg-subtle ${
                s.key === current ? "bg-subtle font-medium" : ""
              }`}
            >
              {s.label}
              {s.key === current && <span className="t-caption text-fg-3">Showing</span>}
            </Link>
          ))}
        </div>
      )}
      <button
        onClick={() => setOpen((o) => !o)}
        className="t-small inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-hairline bg-elevated px-3 sm:px-4 shadow-[0_4px_16px_rgba(0,0,0,.08)] hover:bg-subtle"
      >
        <Icon icon={TestTube01Icon} size={16} className="text-fg" />
        <span className="hidden sm:inline">Demo states</span>
      </button>
    </div>
  );
}
