import Image from "next/image";
import {
  ArrowDown02Icon,
  ArrowRight02Icon,
  BubbleChatQuestionIcon,
  Coins01Icon,
  ViewIcon,
} from "@hugeicons/core-free-icons";
import { Brand, ButtonLink, Icon } from "@/components/ui";
import { ThemeToggle } from "@/components/theme-toggle";

const values = [
  { icon: ViewIcon, text: "Where your money really went" },
  { icon: Coins01Icon, text: "Small charges you never noticed" },
  { icon: BubbleChatQuestionIcon, text: "Unclear transfers, explained once" },
];

const mix = [
  { label: "Savings & thrift", pct: 18, color: "var(--cat-savings)" },
  { label: "Groceries", pct: 15, color: "var(--cat-groceries)" },
  { label: "Rent", pct: 13, color: "var(--cat-rent)" },
  { label: "Food delivery", pct: 11, color: "var(--cat-food-delivery)" },
];

export default function Intro() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="mx-auto w-full max-w-[1200px] px-4 sm:px-6">
        <div className="flex h-20 items-center border-b border-hairline">
          <Brand />
          <div className="flex-1" />
          <ThemeToggle />
          <ButtonLink href="/privacy" variant="ghost" className="ml-2 hidden sm:inline-flex">
            How it works
          </ButtonLink>
          <ButtonLink href="/sign-in" variant="outline" className="ml-2">
            Sign in
          </ButtonLink>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-[1200px] flex-1 grid-cols-1 items-center gap-16 px-4 py-6 sm:px-6 lg:grid-cols-[520px_1fr] lg:gap-20">
        <section className="stagger py-10">
          <h1 className="t-display-xl">See where your naira really went.</h1>
          <p className="t-lead mt-5 text-fg-2">
            Upload a bank statement. We clean up every line, ask you about the ones we can’t
            read, and show you the full picture.
          </p>
          <ul className="mt-8 space-y-3.5">
            {values.map((v) => (
              <li key={v.text} className="t-body flex items-center gap-3">
                <Icon icon={v.icon} size={20} />
                {v.text}
              </li>
            ))}
          </ul>
          <div className="mt-10 flex items-center gap-4">
            <ButtonLink href="/privacy" size="lg">
              Get started
              <Icon icon={ArrowRight02Icon} size={18} className="text-on-primary" />
            </ButtonLink>
            <span className="t-small text-fg-2">No sign-up needed</span>
          </div>
        </section>

        <HeroCard />
      </main>
    </div>
  );
}

function HeroCard() {
  return (
    <div
      aria-label="Example: a raw statement line, how NairaLenz reads it, and a spending summary"
      className="relative flex min-h-[520px] items-center overflow-hidden rounded-[20px] bg-subtle p-4 sm:p-6 lg:min-h-[771px] lg:p-9"
    >
      <Image
        src="/hero-bg.jpg"
        alt=""
        fill
        priority
        sizes="600px"
        className="scale-110 object-cover blur-[24px] dark:opacity-20"
      />
      <div className="stagger relative w-full space-y-5">
        {/* Raw line */}
        <div className="rounded-2xl border border-dashed border-white/80 bg-white/45 px-5 py-4 backdrop-blur-xl dark:border-white/15 dark:bg-white/5">
          <p className="t-mono uppercase tracking-wide text-fg-3">Your statement says</p>
          <div className="t-mono mt-2 flex flex-wrap gap-x-4 gap-y-1 text-fg-2">
            <span className="shrink-0 text-fg-3">03-Sep-2026</span>
            <span className="order-last basis-full sm:order-none sm:basis-0 sm:flex-1">NIP/GTB/CHIDI EZE NWANKWO/TRF TO CHIDI/0712</span>
            <span className="ml-auto shrink-0 tnum sm:ml-0">−45,000.00</span>
          </div>
        </div>

        <p className="t-small flex items-center justify-center gap-2">
          <Icon icon={ArrowDown02Icon} size={16} />
          NairaLenz reads it as
        </p>

        {/* Clean line */}
        <div className="flex items-center gap-3.5 rounded-2xl bg-white/80 px-5 py-4 backdrop-blur-xl dark:bg-surface/80">
          <Image src="/chidi.png" alt="" width={44} height={44} className="rounded-full" />
          <div className="flex-1">
            <p className="t-body font-medium">Chidi Eze</p>
            <p className="t-caption mt-0.5 flex items-center gap-2 text-fg-2">
              <span className="t-label rounded-full bg-primary px-2 py-0.5 text-on-primary">Rent</span>
              Every 3rd · 3 payments
            </p>
          </div>
          <div className="text-right">
            <p className="t-body font-medium tnum">₦45,000</p>
            <p className="t-caption mt-0.5 text-fg-2 tnum">₦135,000 in 3 months</p>
          </div>
        </div>

        {/* Mini pulse */}
        <div className="rounded-2xl bg-white/80 p-5 backdrop-blur-xl dark:bg-surface/80">
          <p className="t-small text-fg-2">Money out · Sep–Nov 2026</p>
          <p className="t-display mt-1 tnum">₦1,068,027</p>
          <div className="mt-5 flex h-2.5 gap-0.5">
            {mix.map((m) => (
              <span key={m.label} className="rounded-full" style={{ flex: m.pct, background: m.color }} />
            ))}
            <span className="rounded-full" style={{ flex: 43, background: "var(--cat-other)" }} />
          </div>
          <ul className="t-caption mt-4 flex flex-wrap gap-x-3.5 gap-y-1 whitespace-nowrap text-fg-2">
            {mix.map((m) => (
              <li key={m.label} className="flex items-center gap-1.5">
                <span className="size-2 rounded-[2px]" style={{ background: m.color }} />
                {m.label} <span className="tnum">{m.pct}%</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
