/** Shown while a screen's content is getting ready. Mirrors the real layout so nothing jumps. */
const Bar = ({ className = "" }: { className?: string }) => (
  <div className={`animate-pulse rounded-lg bg-subtle ${className}`} />
);

export function FlowSkeleton({ wide = false }: { wide?: boolean }) {
  return (
    <div className="flex min-h-screen flex-col" aria-busy="true" aria-label="Loading">
      <div className="mx-auto w-full max-w-[1200px] px-6">
        <div className="flex h-20 items-center justify-center border-b border-hairline">
          <Bar className="h-7 w-28" />
        </div>
      </div>
      <main className="flex flex-1 items-center justify-center px-6 py-16">
        <div className={`w-full ${wide ? "max-w-[1040px]" : "max-w-[640px]"} space-y-4`}>
          <Bar className="h-9 w-2/3" />
          <Bar className="h-5 w-1/2" />
          <Bar className="mt-6 h-[260px] w-full rounded-2xl" />
          <Bar className="h-12 w-full" />
        </div>
      </main>
    </div>
  );
}

export function PulseSkeleton() {
  return (
    <div className="min-h-screen bg-canvas" aria-busy="true" aria-label="Loading your Money Pulse">
      <div className="h-[72px] border-b border-hairline bg-surface" />
      <main className="mx-auto max-w-[1200px] space-y-6 px-6 pt-12">
        <Bar className="h-9 w-72 bg-hairline" />
        <Bar className="h-[133px] w-full rounded-xl bg-surface" />
        <Bar className="h-[140px] w-full rounded-xl bg-surface" />
        <Bar className="h-[340px] w-full rounded-xl bg-surface" />
        <div className="grid gap-6 lg:grid-cols-[1fr_460px]">
          <Bar className="h-[520px] rounded-xl bg-surface" />
          <Bar className="h-[520px] rounded-xl bg-surface" />
        </div>
      </main>
    </div>
  );
}
