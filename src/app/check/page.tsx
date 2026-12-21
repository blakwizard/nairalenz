"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { FlowSkeleton } from "@/components/skeleton";
import { CheckView, type CheckState } from "./check-view";

function View() {
  const s = useSearchParams().get("state");
  return <CheckView state={s === "failed" || s === "incomplete" ? s : "passed"} />;
}

export default function CheckPage() {
  return (
    <Suspense fallback={<FlowSkeleton />}>
      <View />
    </Suspense>
  );
}
