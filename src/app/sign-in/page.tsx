"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FlowHeader, Page } from "@/components/flow";
import { Button } from "@/components/ui";
import { CodeStep } from "@/app/pulse/overlays";
import { setSession } from "@/lib/session";

/** 11a → 11a-2: sign in with a one-time code, then go straight to upload with saved labels. */
export default function SignIn() {
  const router = useRouter();
  const [step, setStep] = useState<"enter" | "verify">("enter");
  const [contact, setContact] = useState("0803 460 2037");
  const masked = contact.includes("@") ? contact.replace(/^(.).*(@.*)$/, "$1•••$2") : contact.replace(/^(\d{4})\s?\d{3}\s?(\d{4})$/, "$1 ••• $2");

  function signedIn() {
    // Tobi saved these labels after her first statement (Sep–Nov). Now she brings Dec–Jan.
    setSession(() => ({
      self: "mine",
      answers: { chidi: "Rent", bolanle: "Savings/Thrift", mummy: "Family support", emeka: "Yes, leave both out", kemi: "Side hustle income" },
      remember: { chidi: true, bolanle: true, mummy: true, kemi: true },
      savedAs: contact,
      stmt: 2,
    }));
    router.push("/upload");
  }

  return (
    <Page>
      <FlowHeader back={step === "enter" ? false : undefined} />
      <main className="flex flex-1 items-center justify-center px-6 py-16">
        <div className="w-full max-w-[400px]">
          {step === "enter" ? (
            <form
              className="text-center"
              onSubmit={(e) => {
                e.preventDefault();
                if (contact.trim().length >= 5) setStep("verify");
              }}
            >
              <h1 className="t-title">Welcome back</h1>
              <p className="t-body mt-1.5 text-fg-2">Sign in to use your saved labels.</p>
              <div className="mt-8 text-left">
                <label htmlFor="contact" className="t-small font-medium">
                  Phone number or email
                </label>
                <input
                  id="contact"
                  autoFocus
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  className="t-body mt-2 h-12 w-full rounded-lg border border-primary bg-surface px-4 outline-none focus:ring-1 focus:ring-primary"
                />
                <p className="t-caption mt-2 text-fg-2">We’ll send a 6-digit code to sign you in. No password.</p>
              </div>
              <Button size="lg" type="submit" className="mt-6 w-full">
                Send code
              </Button>
              <Link href="/privacy" className="t-small mt-4 inline-block font-medium underline underline-offset-2">
                New here? Start without an account
              </Link>
            </form>
          ) : (
            <CodeStep
              masked={masked}
              onBack={() => setStep("enter")}
              onOk={signedIn}
              sub={`We sent a 6-digit code to ${masked}.`}
              footer={["You’re signed in as soon as the 6th digit is in.", "Check the latest SMS and try again."]}
            />
          )}
        </div>
      </main>
    </Page>
  );
}
