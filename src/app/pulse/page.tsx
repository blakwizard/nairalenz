"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { PulseSkeleton } from "@/components/skeleton";
import { PulseView } from "./pulse-view";

function View() {
  const q = useSearchParams();
  // "?state=unclear" (from "Skip to my insights") needs no handling: the session already holds the truth.
  return <PulseView demo={q.get("demo") ?? undefined} open={q.get("open") ?? undefined} />;
}

export default function PulsePage() {
  return (
    <Suspense fallback={<PulseSkeleton />}>
      <View />
    </Suspense>
  );
}
