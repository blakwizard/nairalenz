"use client";

import {
  AlertCircleIcon,
  CheckmarkCircle02Icon,
  File01Icon,
  Mail01Icon,
  Message01Icon,
  Shield01Icon,
  SmartPhone01Icon,
  SquareLock02Icon,
  SquareUnlock02Icon,
  ViewIcon,
  ViewOffSlashIcon,
} from "@hugeicons/core-free-icons";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { DemoStates, FlowHeader, Page } from "@/components/flow";
import { Button, Icon } from "@/components/ui";
import { statements } from "@/data/statements";
import { useSession } from "@/lib/session";

const DEMO_PASSWORD = "4417";

export default function Unlock() {
  const router = useRouter();
  const st = statements[useSession().stmt ?? 1];
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const [state, setState] = useState<"enter" | "wrong" | "unlocked">("enter");
  const [page, setPage] = useState(1);

  // Once unlocked, count through the 6 pages, then hand over to Reading.
  useEffect(() => {
    if (state !== "unlocked") return;
    if (page < st.pages) {
      const t = setTimeout(() => setPage((p) => p + 1), 320);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => router.push("/read"), 450);
    return () => clearTimeout(t);
  }, [state, page, router, st.pages]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!pw) return;
    setState(pw.trim() === DEMO_PASSWORD ? "unlocked" : "wrong");
  }

  const unlocked = state === "unlocked";
  const wrong = state === "wrong";

  return (
    <Page>
      <FlowHeader step="Step 1 of 3 · Upload › Unlock" back="/upload?state=locked" />
      <main className="flex flex-1 items-center justify-center px-4 py-10 sm:px-6 sm:py-16">
        <form onSubmit={submit} className="w-full max-w-[440px] text-center">
          <span className={`mx-auto grid size-14 place-items-center rounded-full ${unlocked ? "bg-success-bg" : "bg-subtle"}`}>
            <Icon
              icon={unlocked ? SquareUnlock02Icon : SquareLock02Icon}
              size={24}
              className={unlocked ? "text-success" : "text-fg"}
            />
          </span>
          <h1 className="t-title mt-5">{unlocked ? "Unlocked" : "Unlock your statement"}</h1>
          <p className="t-small mt-1.5 text-fg-2">
            {unlocked ? "Starting to read your statement…" : "This PDF is password-protected."}
          </p>
          <span className="t-caption mt-5 inline-flex items-center gap-2 rounded-full bg-subtle px-3 py-1.5">
            <Icon icon={File01Icon} size={14} className="text-fg" />
            {st.file} · {st.pages} pages
          </span>

          <div className="mt-6 text-left">
            <label htmlFor="pw" className="t-small font-medium">
              PDF password
            </label>
            <div
              className={`mt-2 flex h-12 items-center gap-2 rounded-lg border bg-surface px-3.5 focus-within:border-primary focus-within:ring-1 focus-within:ring-primary ${
                wrong ? "border-danger-solid" : unlocked ? "border-success-solid" : "border-strong"
              }`}
            >
              <input
                id="pw"
                autoFocus
                disabled={unlocked}
                type={show ? "text" : "password"}
                value={pw}
                onChange={(e) => {
                  setPw(e.target.value);
                  if (wrong) setState("enter");
                }}
                placeholder={`Demo password: ${DEMO_PASSWORD}`}
                className="t-body flex-1 bg-transparent outline-none placeholder:text-fg-3"
                aria-invalid={wrong}
                aria-describedby="pw-help"
              />
              {unlocked ? (
                <Icon icon={CheckmarkCircle02Icon} size={18} className="text-success" />
              ) : (
                <button
                  type="button"
                  onClick={() => setShow((s) => !s)}
                  aria-label={show ? "Hide password" : "Show password"}
                  className="cursor-pointer"
                >
                  <Icon icon={show ? ViewIcon : ViewOffSlashIcon} size={18} />
                </button>
              )}
            </div>
            <p id="pw-help" className={`t-caption mt-2 flex items-center gap-1.5 ${wrong ? "text-danger" : unlocked ? "text-success" : "text-fg-2"}`}>
              {wrong && <Icon icon={AlertCircleIcon} size={14} className="text-danger" />}
              {unlocked && <Icon icon={Shield01Icon} size={14} className="text-success" />}
              {wrong
                ? "That password didn’t open this file. Check for typos, and try again."
                : unlocked
                  ? "Password used once and cleared"
                  : "Usually in the email or SMS your bank sent with the statement."}
            </p>
          </div>

          {unlocked ? (
            <div className="mt-4 text-left">
              <div className="h-[3px] overflow-hidden rounded-full bg-subtle">
                <div
                className="h-full rounded-full bg-primary transition-[width] duration-300 ease-out"
                style={{ width: `${(page / st.pages) * 100}%` }}
              />
              </div>
              <p className="t-caption mt-2 tnum text-fg-2" aria-live="polite">
                {page < st.pages ? `Reading page ${page} of ${st.pages}` : `All ${st.pages} pages open`}
              </p>
            </div>
          ) : (
            <>
              <Button size="lg" type="submit" className="mt-6 w-full" disabled={!pw}>
                Unlock and read
              </Button>
              <p className="t-caption mt-3 flex items-center justify-center gap-1.5 text-fg-2">
                <Icon icon={Shield01Icon} size={14} />
                Used once to open the file. Never saved.
              </p>
            </>
          )}

          {wrong && (
            <div className="fade-in mt-5 rounded-xl bg-subtle p-4 text-left">
              <p className="t-small font-medium">Where people usually find it</p>
              <ul className="t-small mt-2.5 space-y-2">
                {[
                  [Mail01Icon, "The email your statement came in"],
                  [Message01Icon, "An SMS from your bank around the same time"],
                  [SmartPhone01Icon, "Your bank app, on the statement request page"],
                ].map(([icon, t]) => (
                  <li key={t as string} className="flex items-center gap-2.5">
                    <Icon icon={icon as typeof Mail01Icon} size={16} />
                    {t as string}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {!unlocked && (
            <Link href="/upload" className="t-small mt-6 inline-block font-medium underline underline-offset-2">
              Use a different file
            </Link>
          )}
        </form>
      </main>
      <DemoStates
        current="unlock"
        states={[
          { key: "unlock", label: `Enter password (demo: ${DEMO_PASSWORD})`, href: "/unlock" },
          { key: "upload", label: "Back to upload states", href: "/upload?state=locked" },
        ]}
      />
    </Page>
  );
}
