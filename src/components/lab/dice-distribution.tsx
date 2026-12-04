import { cn } from "@/lib/utils";

interface DiceDistributionProps {
  counts: readonly number[];
  expected: readonly number[];
  tone: "teal" | "coral";
  label: string;
}

export function DiceDistribution({ counts, expected, tone, label }: DiceDistributionProps) {
  const largestValue = Math.max(1, ...counts, ...expected);
  const scaleMax = largestValue * 1.18;
  const expectedValue = expected[0] ?? 0;
  const expectedPosition = (expectedValue / scaleMax) * 100;

  return (
    <figure aria-label={label}>
      <div className="flex items-center justify-between gap-3 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
        <span>Observed frequency</span>
        <span>{counts.reduce((sum, count) => sum + count, 0).toLocaleString()} rolls</span>
      </div>
      <div className="relative mt-5 h-60 border-b border-foreground/30 sm:h-64">
        {expectedValue > 0 && (
          <div
            className="pointer-events-none absolute inset-x-0 z-10 border-t-2 border-dashed border-foreground/55"
            style={{ bottom: `${expectedPosition}%` }}
          >
            <span className="absolute right-0 -translate-y-full bg-card px-1.5 pb-1 font-mono text-[10px] uppercase tracking-wide text-muted-foreground">
              Expected {expectedValue.toFixed(1)}
            </span>
          </div>
        )}
        <div className="grid h-full grid-cols-6 items-end gap-2 sm:gap-4">
          {counts.map((count, index) => (
            <div
              key={index}
              className="flex h-full min-w-0 flex-col items-center justify-end gap-2"
            >
              <span className="font-mono text-xs font-medium tabular-nums sm:text-sm">{count}</span>
              <div
                className={cn(
                  "w-full max-w-14 rounded-t-lg border border-b-0 transition-[height] duration-500",
                  tone === "teal" ? "border-teal bg-teal" : "border-coral bg-coral",
                )}
                style={{ height: `${(count / scaleMax) * 100}%` }}
                aria-hidden="true"
              />
            </div>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-6 gap-2 pt-3 text-center sm:gap-4">
        {counts.map((_, index) => (
          <span key={index} className="font-mono text-sm font-medium">
            {index + 1}
          </span>
        ))}
      </div>
      <figcaption className="sr-only">
        {counts.map((count, index) => `Face ${index + 1}: ${count} rolls.`).join(" ")}
      </figcaption>
    </figure>
  );
}
