import type { Tone } from "@/data/clarify";

const tones: Record<Tone, string> = {
  pending: "bg-pending-bg text-pending",
  info: "bg-info-bg text-info",
  success: "bg-success-bg text-success",
  warning: "bg-warning-bg text-warning",
  neutral: "bg-subtle text-fg-2",
};

export function Avatar({ initials, tone, size = 44 }: { initials: string; tone: Tone; size?: number }) {
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-full ${tones[tone]} ${size >= 40 ? "t-small" : "t-caption"}`}
      style={{ width: size, height: size }}
      aria-hidden
    >
      {initials}
    </span>
  );
}
