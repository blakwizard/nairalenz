import { Suspense } from "react";
import { UploadView, type UploadState } from "./upload-view";

const valid: UploadState[] = ["empty", "locked", "payslip", "scan", "unsupported", "toolarge"];

async function View({ searchParams }: { searchParams: PageProps<"/upload">["searchParams"] }) {
  const { state, own } = await searchParams;
  const s = valid.includes(state as UploadState) ? (state as UploadState) : "empty";
  return <UploadView state={s} own={own === "1"} />;
}

export default function UploadPage({ searchParams }: PageProps<"/upload">) {
  return (
    <Suspense>
      <View searchParams={searchParams} />
    </Suspense>
  );
}
