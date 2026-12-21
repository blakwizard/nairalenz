import { Suspense } from "react";
import { CheckView, type CheckState } from "./check-view";

async function View({ searchParams }: { searchParams: PageProps<"/check">["searchParams"] }) {
  const { state } = await searchParams;
  const s: CheckState = state === "failed" || state === "incomplete" ? state : "passed";
  return <CheckView state={s} />;
}

export default function CheckPage({ searchParams }: PageProps<"/check">) {
  return (
    <Suspense>
      <View searchParams={searchParams} />
    </Suspense>
  );
}
