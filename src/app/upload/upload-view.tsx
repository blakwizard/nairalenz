"use client";

import {
  Alert02Icon,
  AlertCircleIcon,
  ArrowRight02Icon,
  Cancel01Icon,
  CheckmarkCircle02Icon,
  File01Icon,
  HelpCircleIcon,
  InformationCircleIcon,
  Mail01Icon,
  Shield01Icon,
  SquareLock02Icon,
  Upload04Icon,
} from "@hugeicons/core-free-icons";
import { useRouter } from "next/navigation";
import { useRef, useState, type ReactNode } from "react";
import { DemoStates, FlowHeader, Page } from "@/components/flow";
import { Button, ButtonLink, Icon } from "@/components/ui";

export type UploadState = "empty" | "locked" | "payslip" | "scan" | "unsupported" | "toolarge";

const DEMO_FILE = "GTBank_Statement_Sep-Nov_2026.pdf";
const banks = ["GTBank", "Access", "UBA", "Zenith", "Kuda", "Moniepoint", "OPay", "PalmPay"];

const files: Record<Exclude<UploadState, "empty">, { name: string; meta: string }> = {
  locked: { name: DEMO_FILE, meta: "6 pages · 412 KB · PDF" },
  payslip: { name: "Payslip_November_2026.pdf", meta: "1 page · 88 KB · PDF" },
  scan: { name: "Statement_scan.pdf", meta: "6 pages · 3.8 MB · scanned image" },
  unsupported: { name: "Wema_ALAT_Statement_Sep-Nov.pdf", meta: "5 pages · 388 KB · PDF" },
  toolarge: { name: "GTBank_Statement_Jan-Dec_2026.pdf", meta: "38 pages · 24.6 MB · PDF" },
};

export function UploadView({ state, own }: { state: UploadState; own: boolean }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const [help, setHelp] = useState(false);

  const pick = () => input.current?.click();
  const onFile = () => router.push("/upload?state=locked&own=1");
  const reset = () => router.push("/upload");

  const tone =
    state === "locked" ? "ok" : state === "toolarge" || state === "payslip" ? "danger" : "warning";

  return (
    <Page>
      <FlowHeader step="Step 1 of 3 · Upload" back="/privacy" />
      <input ref={input} type="file" accept=".pdf,.csv,.xlsx,.xls" hidden onChange={onFile} />
      <main className="flex flex-1 justify-center px-6 py-16">
        <div className="w-full max-w-[640px]">
          <h1 className="t-display">Upload your bank statement</h1>
          <p className="t-body mt-2 text-fg-2">
            PDF, Excel or CSV, straight from your bank app or email. Three months gives the clearest picture.
          </p>

          <div className="mt-7">
            {state === "empty" ? (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDrag(true);
                }}
                onDragLeave={() => setDrag(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDrag(false);
                  onFile();
                }}
                className={`flex h-[260px] flex-col items-center justify-center rounded-2xl border-[1.5px] border-dashed transition-colors ${
                  drag ? "border-primary bg-hover" : "border-strong bg-subtle"
                }`}
              >
                <span className="grid size-[52px] place-items-center rounded-full bg-surface">
                  <Icon icon={Upload04Icon} size={22} className="text-fg" />
                </span>
                <p className="t-body mt-4 font-medium">Drop your statement here</p>
                <p className="t-caption mt-1 text-fg-2">PDF, Excel or CSV · up to 10 MB</p>
                <Button variant="outline" className="mt-4" onClick={pick}>
                  Choose a file
                </Button>
              </div>
            ) : (
              <FileCard file={files[state]} tone={tone} onRemove={reset}>
                <Status state={state} />
              </FileCard>
            )}
          </div>

          {own && state === "locked" && (
            <p className="t-caption mt-3 flex items-center gap-2 text-fg-2">
              <Icon icon={InformationCircleIcon} size={16} />
              Demo: we’ll use Tobi’s sample statement. Your file never left your device.
            </p>
          )}

          {state === "locked" && (
            <div className="mt-6 flex items-center gap-4">
              <ButtonLink href="/unlock" size="lg">
                Continue
                <Icon icon={ArrowRight02Icon} size={18} className="text-on-primary" />
              </ButtonLink>
              <span className="t-small text-fg-2">Next: unlock the PDF</span>
            </div>
          )}
          {state !== "empty" && state !== "locked" && (
            <div className="mt-6 flex items-center gap-4">
              <Button size="lg" onClick={pick}>
                {state === "toolarge" ? "Choose a smaller file" : "Choose another file"}
              </Button>
              <span className="t-small text-fg-2">
                {state === "unsupported" ? "Supported banks are listed below" : "Nothing was read or kept"}
              </span>
            </div>
          )}

          <div className="mt-4 flex items-center justify-between">
            <span className="t-caption flex items-center gap-1.5 text-fg-2">
              <Icon icon={Shield01Icon} size={16} />
              Deleted right after reading
            </span>
            <button
              onClick={() => setHelp(true)}
              className="t-caption flex cursor-pointer items-center gap-1.5 underline underline-offset-2"
            >
              <Icon icon={HelpCircleIcon} size={16} className="text-fg" />
              {state === "scan" ? "How do I get the original PDF?" : "How do I get my statement?"}
            </button>
          </div>

          <p className="t-label mt-10 text-fg-3 uppercase">Works with statements from</p>
          <ul className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-2">
            {banks.map((b) => (
              <li key={b} className="t-caption flex items-center gap-1.5 text-fg-2">
                <span className="t-label grid size-[18px] place-items-center rounded-full bg-subtle text-[9px] text-fg">
                  {b[0]}
                </span>
                {b}
              </li>
            ))}
            <li className="t-caption text-fg-3">+ more</li>
          </ul>

          {state === "empty" && (
            <div className="mt-9 flex items-center gap-4 rounded-xl border border-hairline p-5">
              <div className="flex-1">
                <p className="t-small font-medium">Don’t have a statement handy?</p>
                <p className="t-caption mt-0.5 text-fg-2">Try a sample GTBank statement (Sep–Nov 2026)</p>
              </div>
              <ButtonLink href="/upload?state=locked" variant="secondary">
                Try a demo statement
              </ButtonLink>
            </div>
          )}
        </div>
      </main>

      {help && <HelpDrawer onClose={() => setHelp(false)} onPick={() => { setHelp(false); pick(); }} />}

      <DemoStates
        current={state}
        states={[
          { key: "empty", label: "Empty", href: "/upload" },
          { key: "locked", label: "Recognised, locked PDF", href: "/upload?state=locked" },
          { key: "payslip", label: "Not a statement (payslip)", href: "/upload?state=payslip" },
          { key: "scan", label: "Scanned image", href: "/upload?state=scan" },
          { key: "unsupported", label: "Bank not supported yet", href: "/upload?state=unsupported" },
          { key: "toolarge", label: "File too large", href: "/upload?state=toolarge" },
        ]}
      />
    </Page>
  );
}

function FileCard({
  file,
  tone,
  onRemove,
  children,
}: {
  file: { name: string; meta: string };
  tone: "ok" | "warning" | "danger";
  onRemove: () => void;
  children: ReactNode;
}) {
  const border = { ok: "border-hairline", warning: "border-warning-solid", danger: "border-danger-solid" }[tone];
  const strip = { ok: "bg-hover", warning: "bg-warning-bg", danger: "bg-danger-bg" }[tone];
  return (
    <div className={`overflow-hidden rounded-xl border bg-surface ${border}`}>
      <div className="flex items-center gap-3.5 px-4 py-3.5">
        <span className="grid size-11 place-items-center rounded-[10px] bg-subtle">
          <Icon icon={File01Icon} size={22} className="text-fg" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="t-small truncate font-medium">{file.name}</p>
          <p className="t-caption text-fg-2">{file.meta}</p>
        </div>
        <button onClick={onRemove} aria-label="Remove file" className="grid size-8 cursor-pointer place-items-center rounded-lg hover:bg-subtle">
          <Icon icon={Cancel01Icon} size={16} />
        </button>
      </div>
      <div className={`space-y-2.5 px-4 py-3.5 ${strip}`}>{children}</div>
    </div>
  );
}

function Line({ icon, cls, children }: { icon: typeof File01Icon; cls: string; children: ReactNode }) {
  return (
    <p className="t-small flex gap-2.5">
      <Icon icon={icon} size={18} className={`mt-px shrink-0 ${cls}`} />
      <span>{children}</span>
    </p>
  );
}

function Fixes({ items }: { items: string[] }) {
  return (
    <div className="pl-7">
      <p className="t-label text-fg-2 uppercase">What you can do</p>
      <ul className="t-small mt-1.5 list-disc space-y-1 pl-4">
        {items.map((i) => (
          <li key={i}>{i}</li>
        ))}
      </ul>
    </div>
  );
}

function Status({ state }: { state: UploadState }) {
  switch (state) {
    case "locked":
      return (
        <>
          <Line icon={CheckmarkCircle02Icon} cls="text-success">
            Looks like a GTBank statement. We’ll confirm the name and dates once it’s unlocked.
          </Line>
          <Line icon={SquareLock02Icon} cls="text-fg">
            This PDF is password-protected. We’ll ask for the password next, and we never save it.
          </Line>
        </>
      );
    case "payslip":
      return (
        <Line icon={AlertCircleIcon} cls="text-danger">
          This looks like a payslip, not a bank statement. We need the statement your bank sends, with every
          transaction listed.
        </Line>
      );
    case "scan":
      return (
        <Line icon={Alert02Icon} cls="text-warning">
          This statement is a photo or scan, so we can’t read every number reliably. Download the original PDF
          from your bank app instead.
        </Line>
      );
    case "unsupported":
      return (
        <>
          <Line icon={Alert02Icon} cls="text-warning">
            <span className="font-medium text-warning">We can’t read ALAT by Wema statements yet.</span>
            <br />
            Your file is fine. We just haven’t learnt this bank’s layout yet, so nothing was read or kept.
          </Line>
          <Fixes
            items={[
              "If your bank app can export Excel or CSV, upload that instead. Those usually work.",
              "Or try a statement from another account you use, like Kuda or OPay.",
            ]}
          />
        </>
      );
    case "toolarge":
      return (
        <>
          <Line icon={AlertCircleIcon} cls="text-danger">
            <span className="font-medium text-danger">This file is 24.6 MB. The limit is 10 MB.</span>
            <br />A full year is usually too big. Three months gives the clearest picture anyway.
          </Line>
          <Fixes
            items={[
              "In your bank app, set the dates to the last 3 months and download again.",
              "If you need the full year, split it into two or more files and upload them one by one.",
            ]}
          />
        </>
      );
    default:
      return null;
  }
}

const steps = [
  ["Open the GTWorld app and sign in", ""],
  ["Tap your account, then Statement", "Some versions call it ‘Request statement’"],
  ["Set the dates to the last 3 months", "Sep to Nov, for example"],
  ["Choose PDF and send it to your email", "It usually lands within a few minutes"],
  ["Download it, then drop it here", "Straight from the email, no edits"],
];

function HelpDrawer({ onClose, onPick }: { onClose: () => void; onPick: () => void }) {
  const [bank, setBank] = useState("GTBank");
  return (
    <div className="fixed inset-0 z-50 bg-black/30" onClick={onClose}>
      <aside
        role="dialog"
        aria-label="Get your statement"
        onClick={(e) => e.stopPropagation()}
        className="absolute top-0 right-0 flex h-full w-full max-w-[520px] flex-col gap-6 overflow-y-auto bg-elevated px-10 py-8 shadow-[0_12px_32px_rgba(0,0,0,.12)]"
      >
        <div className="flex items-start gap-3">
          <div className="flex-1">
            <h2 className="t-title">Get your statement</h2>
            <p className="t-small mt-1.5 text-fg-2">Pick your bank. It takes about 2 minutes in the app.</p>
          </div>
          <button onClick={onClose} aria-label="Close" className="grid size-9 cursor-pointer place-items-center rounded-lg bg-subtle">
            <Icon icon={Cancel01Icon} size={18} />
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {banks.map((b) => (
            <button
              key={b}
              onClick={() => setBank(b)}
              className={`t-caption cursor-pointer rounded-full px-3 py-1.5 ${
                bank === b ? "bg-primary text-on-primary" : "bg-subtle"
              }`}
            >
              {b}
            </button>
          ))}
        </div>
        <ol className="overflow-hidden rounded-xl border border-hairline">
          {steps.map(([a, s], i) => (
            <li key={a} className="flex gap-3.5 border-b border-hairline px-4 py-3.5 last:border-b-0">
              <span className="t-label grid size-6 shrink-0 place-items-center rounded-full bg-subtle">{i + 1}</span>
              <span>
                <span className="t-small block font-medium">
                  {i === 0 && bank !== "GTBank" ? `Open the ${bank} app and sign in` : a}
                </span>
                {s && <span className="t-caption block text-fg-2">{s}</span>}
              </span>
            </li>
          ))}
        </ol>
        <div className="flex gap-3 rounded-xl bg-subtle p-4">
          <Icon icon={SquareLock02Icon} size={18} className="mt-0.5 text-fg" />
          <div>
            <p className="t-small font-medium">Locked PDF?</p>
            <p className="t-small text-fg-2">
              Banks often lock statements. The password comes in the same email or by SMS. You’ll type it on the
              next screen.
            </p>
          </div>
        </div>
        <div className="flex gap-3">
          <Icon icon={Mail01Icon} size={18} className="mt-0.5" />
          <div>
            <p className="t-small font-medium">Can’t find it in the app?</p>
            <p className="t-small text-fg-2">
              Email your bank’s customer care and ask for a 3-month statement as a PDF. Replies can take a day or
              two.
            </p>
          </div>
        </div>
        <div className="flex-1" />
        <Button size="lg" onClick={onPick}>
          Got it, choose my file
        </Button>
        <p className="t-caption -mt-3 text-fg-3">Menu names can change between app versions.</p>
      </aside>
    </div>
  );
}
