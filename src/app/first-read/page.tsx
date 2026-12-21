import { FlowHeader, Page } from "@/components/flow";
import { ButtonLink } from "@/components/ui";

// Placeholder until the First read + Clarify screens land in the next push.
export default function FirstRead() {
  return (
    <Page>
      <FlowHeader step="Step 3 of 3 · Clarify" back="/check" />
      <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="t-label text-fg-3 uppercase">Coming next</p>
        <h1 className="t-display">First read and clarify</h1>
        <p className="t-body max-w-[440px] text-fg-2">
          This is where NairaLenz shows what it found and asks about the 5 people it couldn’t place.
        </p>
        <ButtonLink href="/" variant="outline">
          Back to start
        </ButtonLink>
      </main>
    </Page>
  );
}
