import Link from "next/link";
import type { ComponentProps } from "react";

type Variant = "primary" | "ghost" | "line";
type Size = "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 font-mono uppercase tracking-[0.1em] transition-all duration-150 whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-40";

const variants: Record<Variant, string> = {
  primary:
    "bg-signal text-ink hover:bg-[#ffc247] active:translate-y-px font-semibold",
  ghost: "text-muted hover:text-paper",
  line: "border border-line-strong text-paper hover:border-signal hover:text-signal active:translate-y-px",
};

const sizes: Record<Size, string> = {
  md: "px-4 py-2.5 text-[11px]",
  lg: "px-6 py-3.5 text-[12px]",
};

export function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  className = "",
  children,
  ...rest
}: {
  href: string;
  variant?: Variant;
  size?: Size;
  className?: string;
  children: React.ReactNode;
} & Omit<ComponentProps<typeof Link>, "href" | "className" | "children">) {
  return (
    <Link
      href={href}
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      {...rest}
    >
      {children}
    </Link>
  );
}

export function Button({
  variant = "primary",
  size = "lg",
  className = "",
  children,
  ...rest
}: {
  variant?: Variant;
  size?: Size;
  className?: string;
  children: React.ReactNode;
} & ComponentProps<"button">) {
  return (
    <button
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

export function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <span className="h-px w-8 bg-line-strong" aria-hidden />
      <span className="eyebrow">{children}</span>
    </div>
  );
}

export function Card({
  className = "",
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={`border border-line bg-ink-2/60 ${className}`}>{children}</div>
  );
}
