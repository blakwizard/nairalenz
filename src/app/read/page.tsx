"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { FlowSkeleton } from "@/components/skeleton";
import { ReadView } from "./read-view";

function View() {
  const q = useSearchParams();
  // `r` changes on "Replay" so the reading animation restarts.
  return <ReadView key={q.get("r") ?? ""} stopped={q.get("state") === "stopped"} />;
}

export default function ReadPage() {
  return (
    <Suspense fallback={<FlowSkeleton wide />}>
      <View />
    </Suspense>
  );
}
