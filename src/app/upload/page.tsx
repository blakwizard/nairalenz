"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { FlowSkeleton } from "@/components/skeleton";
import { UploadView, type UploadState } from "./upload-view";

const valid: UploadState[] = ["empty", "locked", "payslip", "scan", "unsupported", "toolarge"];

function View() {
  const q = useSearchParams();
  const state = q.get("state") as UploadState;
  return <UploadView state={valid.includes(state) ? state : "empty"} own={q.get("own") === "1"} />;
}

export default function UploadPage() {
  return (
    <Suspense fallback={<FlowSkeleton />}>
      <View />
    </Suspense>
  );
}
