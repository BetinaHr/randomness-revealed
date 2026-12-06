import { useMemo, useState } from "react";
import { Check, RotateCcw, Ticket, Trophy, Users } from "lucide-react";

import { SectionHeading } from "@/components/lab/section-heading";
import { RaffleDistribution } from "@/components/lab/raffle-distribution";
import { Button } from "@/components/ui/button";
import { drawWithoutReplacement } from "@/lib/randomness";

const DEFAULT_NAMES = "Maya\nTheo\nPriya\nAlex\nJonas\nNina\nSam\nLuca";

export function RaffleLab() {
  const [nameText, setNameText] = useState(DEFAULT_NAMES);
  const [remaining, setRemaining] = useState<string[]>(DEFAULT_NAMES.split("\n"));
  const [winners, setWinners] = useState<string[]>([]);
  const [drawKey, setDrawKey] = useState(0);

  const names = useMemo(
    () =>
      nameText
        .split("\n")
        .map((name) => name.trim())
        .filter(Boolean),
    [nameText],
  );
  const lastWinner = winners.at(-1) ?? null;
  const individualChance = remaining.length > 0 ? `1 in ${remaining.length}` : "Complete";

  const updateNames = (value: string) => {
    const nextNames = value
      .split("\n")
      .map((name) => name.trim())
      .filter(Boolean);
    setNameText(value);
    setRemaining(nextNames);
    setWinners([]);
    setDrawKey(0);
  };

  const drawWinner = () => {
    const result = drawWithoutReplacement(remaining);
    setRemaining(result.remaining);
    setWinners((current) => [...current, result.name]);
    setDrawKey((key) => key + 1);
  };

  const resetDraw = () => {
    setRemaining(names);
    setWinners([]);
    setDrawKey(0);
  };

  return (
    <section id="raffle" className="scroll-mt-28 border-t py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          number="03"
          eyebrow="The raffle experiment"
          title="Draw winners and test the odds."
          description="Add one name per line. Draw unique winning entries with equal odds, or run repeated rounds to see how weighting changes the distribution."
          aside={
            <div className="inline-flex items-center gap-3 rounded-full border bg-card px-5 py-3 text-sm font-semibold shadow-sm">
              <Ticket className="size-5 text-coral" />
              Fair selection without replacement
            </div>
          }
        />

        <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="rounded-3xl border bg-card p-5 shadow-lift sm:p-7">
            <label htmlFor="raffle-names" className="font-display text-2xl font-semibold">
              Raffle entries
            </label>
            <p className="mt-1 text-sm text-muted-foreground">
              Edit the list below. Changing it resets the draw.
            </p>
            <textarea
              id="raffle-names"
              value={nameText}
              onChange={(event) => updateNames(event.target.value)}
              rows={9}
              spellCheck={false}
              className="mt-5 w-full resize-none rounded-2xl border-2 bg-background p-5 font-body text-base leading-8 outline-none transition-colors focus:border-cobalt focus:ring-2 focus:ring-cobalt/20"
              placeholder="One name per line"
            />
            <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl bg-muted px-4 py-3">
              <span className="inline-flex items-center gap-2 text-sm font-semibold">
                <Users className="size-4" />
                {names.length} valid entries
              </span>
              <span className="font-mono text-xs text-muted-foreground">Equal weight: 1 each</span>
            </div>
            {names.length < 2 && (
              <p className="mt-3 text-sm font-semibold text-destructive">
                Add at least two names to run a raffle.
              </p>
            )}
          </div>

          <div className="overflow-hidden rounded-3xl border bg-cobalt-soft shadow-lift">
            <div className="dot-field flex min-h-80 flex-col items-center justify-center border-b p-7 text-center sm:p-10">
              <span className="mb-5 flex size-14 items-center justify-center rounded-full border bg-card shadow-sm">
                <Trophy className="size-6 text-coral" />
              </span>
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground">
                {lastWinner ? `Winner ${winners.length} of ${names.length}` : "The winning ticket"}
              </p>
              <div
                key={drawKey}
                className={lastWinner ? "animate-winner-in" : undefined}
                aria-live="polite"
              >
                <p className="mt-4 break-words font-display text-5xl font-semibold tracking-[-0.045em] sm:text-6xl">
                  {lastWinner ?? "Who will it be?"}
                </p>
              </div>
              <p className="mt-4 max-w-md text-sm leading-6 text-muted-foreground">
                {lastWinner
                  ? `${lastWinner} has left the pool. Draw again when you're ready.`
                  : "Your randomly selected winner will appear here."}
              </p>
            </div>

            <div className="p-5 sm:p-7">
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-2xl bg-card p-4">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                    Remaining
                  </p>
                  <p className="mt-1 font-display text-2xl font-semibold">{remaining.length}</p>
                </div>
                <div className="rounded-2xl bg-card p-4">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                    Drawn
                  </p>
                  <p className="mt-1 font-display text-2xl font-semibold">{winners.length}</p>
                </div>
                <div className="rounded-2xl bg-card p-4">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                    Chance each
                  </p>
                  <p className="mt-1 font-display text-2xl font-semibold">{individualChance}</p>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-3">
                <Button
                  size="xl"
                  variant="coral"
                  onClick={drawWinner}
                  disabled={names.length < 2 || remaining.length === 0}
                >
                  <Ticket />{" "}
                  {remaining.length === 0
                    ? "Draw complete"
                    : winners.length > 0
                      ? "Draw next winner"
                      : "Draw a winner"}
                </Button>
                <Button
                  size="xl"
                  variant="outline"
                  onClick={resetDraw}
                  disabled={winners.length === 0}
                >
                  <RotateCcw /> Reset draw
                </Button>
              </div>

              {winners.length > 0 && (
                <div className="mt-6 border-t pt-5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.15em] text-muted-foreground">
                    Draw order
                  </p>
                  <ol className="mt-3 flex flex-wrap gap-2">
                    {winners.map((winner, index) => (
                      <li
                        key={`${winner}-${index}`}
                        className="inline-flex items-center gap-2 rounded-full bg-card px-3 py-2 text-sm font-semibold"
                      >
                        <span className="flex size-5 items-center justify-center rounded-full bg-teal text-teal-foreground">
                          <Check className="size-3" />
                        </span>
                        {index + 1}. {winner}
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </div>
          </div>
        </div>
        <RaffleDistribution key={JSON.stringify(names)} names={names} />
      </div>
    </section>
  );
}
