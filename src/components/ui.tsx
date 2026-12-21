"use client";

import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

export function Icon({
  icon,
  size = 20,
  className = "text-icon",
  strokeWidth = 1.5,
}: {
  icon: IconSvgElement;
  size?: number;
  className?: string;
  strokeWidth?: number;
}) {
  return <HugeiconsIcon icon={icon} size={size} strokeWidth={strokeWidth} className={className} />;
}

/** NairaLenz mark — inverts with the theme. */
export function LogoMark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden>
      <rect width="28" height="28" rx="6" fill="var(--primary)" />
      <g fill="var(--text-on-primary)">
        <path d="M19.5615 5.3761C19.8134 5.3761 20.0581 5.40711 20.2929 5.46301H22.623V7.79211C22.6789 8.02687 22.7089 8.2717 22.7089 8.52356C22.7089 10.2619 21.2998 11.671 19.5615 11.671C17.8232 11.671 16.414 10.2619 16.414 8.52356C16.4142 6.78538 17.8233 5.37611 19.5615 5.3761Z" />
        <path d="M8.52377 22.7089C8.27189 22.7089 8.0271 22.6788 7.79233 22.6229H5.46225V20.2938C5.40627 20.0589 5.37631 19.8135 5.37631 19.5614C5.37644 17.8232 6.78556 16.414 8.52377 16.4139C10.262 16.4139 11.6711 17.8232 11.6712 19.5614C11.6712 21.2997 10.2621 22.7089 8.52377 22.7089Z" />
        <rect x="8.87457" y="3.99634" width="21.3857" height="6.8986" rx="3.4493" transform="rotate(45 8.87457 3.99634)" />
      </g>
    </svg>
  );
}

export function Brand() {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="NairaLenz home">
      <LogoMark />
      <span className="t-body font-medium">NairaLenz</span>
    </Link>
  );
}

type BtnProps = {
  variant?: "primary" | "secondary" | "outline" | "ghost";
  size?: "md" | "lg";
  children: ReactNode;
  className?: string;
};

const btnBase =
  "inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-[background-color,color,border-color,transform] duration-150 ease-out active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-40 disabled:pointer-events-none cursor-pointer";
const btnVariant = {
  primary: "bg-primary text-on-primary hover:bg-primary-hover",
  secondary: "bg-subtle text-fg hover:bg-hairline",
  outline: "bg-surface text-fg border border-strong hover:bg-hover",
  ghost: "text-fg-2 hover:text-fg hover:bg-subtle",
};
const btnSize = { md: "h-9 px-3.5 t-small", lg: "h-12 px-6 t-body" };

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  children,
  ...rest
}: BtnProps & Omit<ComponentProps<"button">, "children">) {
  return (
    <button className={`${btnBase} ${btnVariant[variant]} ${btnSize[size]} ${className}`} {...rest}>
      {children}
    </button>
  );
}

export function ButtonLink({
  variant = "primary",
  size = "md",
  className = "",
  children,
  href,
}: BtnProps & { href: string }) {
  return (
    <Link href={href} className={`${btnBase} ${btnVariant[variant]} ${btnSize[size]} ${className}`}>
      {children}
    </Link>
  );
}
