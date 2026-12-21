import { Suspense } from "react";
import { ReadView } from "./read-view";

async function View({ searchParams }: { searchParams: PageProps<"/read">["searchParams"] }) {
  const { state, r } = await searchParams;
  // `r` changes on "Replay" so the reading animation restarts.
  return <ReadView key={String(r ?? "")} stopped={state === "stopped"} />;
}

export default function ReadPage({ searchParams }: PageProps<"/read">) {
  return (
    <Suspense>
      <View searchParams={searchParams} />
    </Suspense>
  );
}
