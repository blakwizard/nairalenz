import { FlowHeader, Page } from "@/components/flow";
import { ButtonLink } from "@/components/ui";

export default function SavePlaceholder() {
  return (
    <Page>
      <FlowHeader back="/pulse" />
      <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="t-label text-fg-3 uppercase">Coming next</p>
        <h1 className="t-display">Save your labels</h1>
        <ButtonLink href="/pulse" variant="outline">Back to my Money Pulse</ButtonLink>
      </main>
    </Page>
  );
}
