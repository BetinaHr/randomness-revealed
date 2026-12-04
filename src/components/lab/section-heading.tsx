import type { ReactNode } from "react";

interface SectionHeadingProps {
  number: string;
  eyebrow: string;
  title: string;
  description: string;
  aside?: ReactNode;
}

export function SectionHeading({
  number,
  eyebrow,
  title,
  description,
  aside,
}: SectionHeadingProps) {
  return (
    <div className="mb-10 grid gap-7 lg:grid-cols-[1fr_auto] lg:items-end">
      <div className="max-w-3xl">
        <div className="mb-5 flex items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-full border border-foreground bg-lemon font-mono text-sm font-medium text-lemon-foreground">
            {number}
          </span>
          <p className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
            {eyebrow}
          </p>
        </div>
        <h2 className="font-display text-4xl font-semibold leading-[1.03] tracking-[-0.04em] sm:text-5xl lg:text-6xl">
          {title}
        </h2>
        <p className="mt-5 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
          {description}
        </p>
      </div>
      {aside}
    </div>
  );
}

interface StatisticProps {
  label: string;
  value: string;
  detail?: string;
}

export function Statistic({ label, value, detail }: StatisticProps) {
  return (
    <div className="rounded-2xl border bg-muted/55 p-4">
      <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
        {label}
      </p>
      <p className="mt-2 font-display text-2xl font-semibold tracking-tight tabular-nums">
        {value}
      </p>
      {detail && <p className="mt-1 text-xs leading-5 text-muted-foreground">{detail}</p>}
    </div>
  );
}
