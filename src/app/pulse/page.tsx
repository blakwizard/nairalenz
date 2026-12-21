import { Suspense } from "react";
import { PulseView } from "./pulse-view";

async function View({ searchParams }: { searchParams: PageProps<"/pulse">["searchParams"] }) {
  const { demo, state, open } = await searchParams;
  // "?state=unclear" comes from "Skip to my insights": the session already holds the truth,
  // so it needs no special handling. "?demo=" is the Demo states shortcut.
  void state;
  return <PulseView demo={typeof demo === "string" ? demo : undefined} open={typeof open === "string" ? open : undefined} />;
}

export default function PulsePage({ searchParams }: PageProps<"/pulse">) {
  return (
    <Suspense>
      <View searchParams={searchParams} />
    </Suspense>
  );
}
