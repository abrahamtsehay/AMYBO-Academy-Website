import Link from "next/link";
import clsx from "clsx";
import type { ComponentProps, ReactNode } from "react";

export const btn = {
  base: "inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-colors disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap",
  size: { sm: "h-9 px-4 text-sm", md: "h-11 px-5 text-[0.95rem]", lg: "h-13 px-7 text-base" },
  variant: {
    primary: "bg-primary text-primary-fg hover:bg-primary-strong shadow-[0_8px_24px_-10px_var(--glow)]",
    secondary: "bg-surface text-fg border border-line-strong hover:border-primary hover:text-primary",
    ghost: "text-fg hover:bg-surface-2",
    youtube: "bg-[#D90000] text-white hover:bg-[#B80000]",
  },
};

type BtnOpts = { variant?: keyof typeof btn.variant; size?: keyof typeof btn.size; className?: string };
export const buttonClass = ({ variant = "primary", size = "md", className }: BtnOpts = {}) =>
  clsx(btn.base, btn.size[size], btn.variant[variant], className);

export function ButtonLink({ variant, size, className, ...props }: ComponentProps<typeof Link> & BtnOpts) {
  return <Link className={buttonClass({ variant, size, className })} {...props} />;
}

export function ExternalButton({
  variant,
  size,
  className,
  children,
  ...props
}: ComponentProps<"a"> & BtnOpts) {
  return (
    <a target="_blank" rel="noopener noreferrer" className={buttonClass({ variant, size, className })} {...props}>
      {children}
    </a>
  );
}

export function SectionHeading({
  title,
  body,
  action,
  as: As = "h2",
  id,
}: {
  title: string;
  body?: string;
  action?: ReactNode;
  as?: "h1" | "h2";
  id?: string;
}) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        <As id={id} className="font-display text-2xl font-semibold tracking-tight text-fg sm:text-3xl">
          {title}
        </As>
        {body && <p className="mt-2 text-muted">{body}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function PageHeader({ title, intro, children }: { title: string; intro?: string; children?: ReactNode }) {
  return (
    <header className="relative overflow-hidden border-b border-line bg-[linear-gradient(180deg,var(--hero-from),var(--hero-to))]">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 -top-24 size-96 rounded-full bg-primary/20 blur-3xl"
      />
      <div className="container-page relative py-14 sm:py-20">
        <h1 className="font-display text-4xl font-semibold tracking-tight text-fg sm:text-5xl">{title}</h1>
        {intro && <p className="mt-4 max-w-2xl text-lg text-muted">{intro}</p>}
        {children}
      </div>
    </header>
  );
}

export function Tag({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={clsx(
        "inline-flex items-center rounded-full border border-line bg-surface-2 px-2.5 py-0.5 text-xs font-medium text-muted",
        className,
      )}
    >
      {children}
    </span>
  );
}

export function EmptyState({ title, body, action }: { title?: string; body: string; action?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-line-strong bg-surface/60 px-6 py-12 text-center">
      {title && <p className="font-display text-lg font-semibold text-fg">{title}</p>}
      <p className="mx-auto mt-2 max-w-md text-muted">{body}</p>
      {action && <div className="mt-6 flex flex-wrap justify-center gap-3">{action}</div>}
    </div>
  );
}
