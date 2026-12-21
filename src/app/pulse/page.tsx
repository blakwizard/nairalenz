import { FlowHeader, Page } from "@/components/flow";
import { ButtonLink } from "@/components/ui";

// Placeholder until the Money Pulse lands in the next push.
export default function Pulse() {
  return (
    <Page>
      <FlowHeader back="/first-read" />
      <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="t-label text-fg-3 uppercase">Coming next</p>
        <h1 className="t-display">Your Money Pulse</h1>
        <p className="t-body max-w-[440px] text-fg-2">Where it went, who you send money to, and the charges you didn’t notice.</p>
        <ButtonLink href="/first-read" variant="outline">Back to the summary</ButtonLink>
      </main>
    </Page>
  );
}
