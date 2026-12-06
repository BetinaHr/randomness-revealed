import { useMemo, useState } from "react";
import { Dices, Eye, Info, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { DiceDistribution } from "@/components/lab/dice-distribution";
import { DiceFace } from "@/components/lab/dice-face";
import { SectionHeading, Statistic } from "@/components/lab/section-heading";
import {
  FAIR_DIE_WEIGHTS,
  RIGGED_DIE_WEIGHTS,
  chiSquareGoodnessOfFit,
  formatPValue,
  rollDie,
} from "@/lib/randomness";
import { cn } from "@/lib/utils";

const EMPTY_COUNTS = [0, 0, 0, 0, 0, 0];
const UNIFORM_PROBABILITIES = [1 / 6, 1 / 6, 1 / 6, 1 / 6, 1 / 6, 1 / 6];

interface DiceState {
  fairCounts: number[];
  riggedCounts: number[];
  fairLast: number;
  riggedLast: number;
  rollKey: number;
}

const INITIAL_STATE: DiceState = {
  fairCounts: [...EMPTY_COUNTS],
  riggedCounts: [...EMPTY_COUNTS],
  fairLast: 1,
  riggedLast: 6,
  rollKey: 0,
};

function getVerdict(sampleSize: number, pValue: number | null) {
  if (sampleSize < 30) {
    return {
      title: "Keep rolling",
      detail: "Collect at least 30 rolls before reading the test result.",
      className: "bg-lemon-soft text-lemon-foreground",
    };
  }
  if (pValue !== null && pValue < 0.05) {
    return {
      title: "Bias signal detected",
      detail: "The outcome pattern differs significantly from uniform at the 5% level.",
      className: "bg-coral-soft text-coral-foreground",
    };
  }
  return {
    title: "Consistent with uniform",
    detail: "This sample does not show significant evidence against equal face probabilities.",
    className: "bg-teal-soft text-teal-foreground",
  };
}

export function DiceLab() {
  const [state, setState] = useState<DiceState>(INITIAL_STATE);
  const [isRevealed, setIsRevealed] = useState(false);

  const fairTest = useMemo(
    () => chiSquareGoodnessOfFit(state.fairCounts, UNIFORM_PROBABILITIES),
    [state.fairCounts],
  );
  const riggedTest = useMemo(
    () => chiSquareGoodnessOfFit(state.riggedCounts, UNIFORM_PROBABILITIES),
    [state.riggedCounts],
  );

  const runRolls = (amount: number) => {
    setState((current) => {
      const fairCounts = [...current.fairCounts];
      const riggedCounts = [...current.riggedCounts];
      let fairLast = current.fairLast;
      let riggedLast = current.riggedLast;

      for (let roll = 0; roll < amount; roll += 1) {
        fairLast = rollDie(FAIR_DIE_WEIGHTS);
        riggedLast = rollDie(RIGGED_DIE_WEIGHTS);
        fairCounts[fairLast - 1] = (fairCounts[fairLast - 1] ?? 0) + 1;
        riggedCounts[riggedLast - 1] = (riggedCounts[riggedLast - 1] ?? 0) + 1;
      }

      return {
        fairCounts,
        riggedCounts,
        fairLast,
        riggedLast,
        rollKey: current.rollKey + 1,
      };
    });
  };

  const fairVerdict = getVerdict(fairTest.sampleSize, fairTest.pValue);
  const riggedVerdict = getVerdict(riggedTest.sampleSize, riggedTest.pValue);

  return (
    <section id="dice" className="scroll-mt-28 border-t py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          number="01"
          eyebrow="The dice experiment"
          title="Two dice. One tells on itself."
          description="Roll both dice together and watch six-face distributions grow. One die is fair and the other is rigged. The dashed line marks what a uniform die would produce on average."
          aside={
            <div className="inline-flex items-center gap-3 rounded-full border bg-card px-5 py-3 text-sm font-semibold shadow-sm">
              <Dices className="size-5 text-coral" />
              Same rolls. Different probabilities.
            </div>
          }
        />

        <div className="rounded-3xl border bg-card p-4 shadow-lift sm:p-6 lg:p-8">
          <div className="flex flex-col gap-5 border-b pb-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.15em] text-muted-foreground">
                Roll controls
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Each control rolls both dice the same number of times.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Button size="lg" onClick={() => runRolls(1)}>
                <Dices /> Roll once
              </Button>
              <Button
                size="lg"
                variant="outline"
                aria-pressed={isRevealed}
                onClick={() => setIsRevealed(!isRevealed)}
              >
                <Eye /> Reveal rigged die
              </Button>
              <Button size="lg" variant="secondary" onClick={() => runRolls(100)}>
                +100 rolls
              </Button>
              <Button size="lg" variant="secondary" onClick={() => runRolls(1000)}>
                +1,000 rolls
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => {
                  setState(INITIAL_STATE);
                  setIsRevealed(false);
                }}
              >
                <RotateCcw /> Reset
              </Button>
            </div>
          </div>

          <div className="mt-7 grid gap-6 lg:grid-cols-2">
            {[
              {
                name: "Die A",
                source: "Fair by design",
                description: "Every face has equal weight.",
                last: state.fairLast,
                counts: state.fairCounts,
                test: fairTest,
                verdict: fairVerdict,
                tone: "teal" as const,
              },
              {
                name: "Die B",
                source: "Deliberately rigged",
                description: "Six has 4× the weight of one.",
                last: state.riggedLast,
                counts: state.riggedCounts,
                test: riggedTest,
                verdict: riggedVerdict,
                tone: "coral" as const,
              },
            ].map((die) => (
              <article key={die.name} className="overflow-hidden rounded-2xl border bg-background">
                <div className="flex items-center justify-between gap-5 border-b p-5 sm:p-6">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="font-display text-2xl font-semibold">{die.name}</h3>
                      {isRevealed && (
                        <span
                          className={cn(
                            "rounded-full px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-wider",
                            die.tone === "teal"
                              ? "bg-teal-soft text-teal-foreground"
                              : "bg-coral-soft text-coral-foreground",
                          )}
                        >
                          {die.source}
                        </span>
                      )}
                    </div>
                    {isRevealed && (
                      <p className="mt-2 text-sm text-muted-foreground">{die.description}</p>
                    )}
                  </div>
                  <div key={`${die.name}-${state.rollKey}`} className="animate-result-in">
                    <DiceFace
                      value={die.last}
                      className={
                        die.tone === "teal" ? "text-teal-foreground" : "text-coral-foreground"
                      }
                      label={`${die.name} last result: ${die.last}`}
                    />
                  </div>
                </div>

                <div className="p-5 sm:p-6">
                  <DiceDistribution
                    counts={die.counts}
                    expected={die.test.expected}
                    tone={die.tone}
                    label={`${die.name} outcome distribution`}
                  />
                  <div className="mt-6 grid grid-cols-2 gap-3">
                    <Statistic
                      label="Chi-square (χ²)"
                      value={die.test.sampleSize ? die.test.statistic.toFixed(2) : "—"}
                      detail="5 degrees of freedom"
                    />
                    <Statistic
                      label="p-value"
                      value={formatPValue(die.test.pValue)}
                      detail="Against equal probabilities"
                    />
                  </div>
                  <div
                    className={cn("mt-3 rounded-2xl p-4", die.verdict.className)}
                    aria-live="polite"
                  >
                    <p className="font-display text-lg font-semibold">{die.verdict.title}</p>
                    <p className="mt-1 text-sm leading-6 opacity-80">{die.verdict.detail}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-6 flex gap-3 rounded-2xl bg-cobalt-soft p-5 text-foreground">
            <Info className="mt-0.5 size-5 shrink-0" />
            <p className="text-sm leading-6">
              <strong>A fair die can still look lumpy.</strong> Small samples vary naturally. Even
              with a 5% threshold, a fair source will occasionally trigger a false alarm.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
