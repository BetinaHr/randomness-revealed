import { useState } from "react";

import { Button } from "@/components/ui/button";
import { chiSquareGoodnessOfFit, formatPValue, randomIndex } from "@/lib/randomness";

const FAVORITE_WEIGHT = 4;
const ALPHA = 0.05;

export function RaffleDistribution({ names }: { names: string[] }) {
  const [favorite, setFavorite] = useState(0);
  const [weighted, setWeighted] = useState(true);
  const [counts, setCounts] = useState(() => names.map(() => 0));
  const [lastWinner, setLastWinner] = useState<number | null>(null);

  if (names.length < 2) return null;

  const fairWeights = names.map(() => 1);
  const weights = names.map((_, index) => (weighted && index === favorite ? FAVORITE_WEIGHT : 1));
  const totalWeight = names.length + (weighted ? FAVORITE_WEIGHT - 1 : 0);
  const result = chiSquareGoodnessOfFit(counts, fairWeights);
  const expected = result.sampleSize / names.length;
  const chartMax = counts.reduce((max, count) => Math.max(max, count), Math.max(1, expected));
  const ready = expected >= 5;

  function reset() {
    setCounts(names.map(() => 0));
    setLastWinner(null);
  }

  function draw(rounds: number) {
    const additions = names.map(() => 0);
    let winner = 0;
    for (let round = 0; round < rounds; round += 1) {
      winner = randomIndex(weights);
      additions[winner] = (additions[winner] ?? 0) + 1;
    }
    setCounts((current) => current.map((count, index) => count + (additions[index] ?? 0)));
    setLastWinner(winner);
  }

  return (
    <section
      aria-labelledby="raffle-test-title"
      className="mt-6 rounded-3xl border bg-card p-5 shadow-lift sm:p-7"
    >
      <h3 id="raffle-test-title" className="font-display text-3xl font-semibold">
        Test the raffle odds
      </h3>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
        Each round starts with the full pool, so a participant can win again. The draw picks a
        random ticket from a pool containing one ticket per entry, or four for the favored entry in
        weighted mode. The χ² test compares the wins with equal odds for every entry.
      </p>

      <div className="mt-5 flex flex-wrap items-end gap-4">
        <label className="grid gap-1 text-sm font-semibold">
          Draw mode
          <select
            className="rounded-lg border bg-background p-2"
            value={weighted ? "weighted" : "fair"}
            onChange={(event) => {
              setWeighted(event.target.value === "weighted");
              reset();
            }}
          >
            <option value="weighted">Weighted odds</option>
            <option value="fair">Equal odds</option>
          </select>
        </label>
        <label className="grid max-w-full gap-1 text-sm font-semibold">
          Favored entry
          <select
            className="max-w-full rounded-lg border bg-background p-2 disabled:opacity-50"
            value={favorite}
            disabled={!weighted}
            onChange={(event) => {
              setFavorite(Number(event.target.value));
              reset();
            }}
          >
            {names.map((name, index) => (
              <option key={index} value={index}>
                {index + 1}. {name}
              </option>
            ))}
          </select>
        </label>
        <Button variant="coral" onClick={() => draw(1)}>
          Draw 1 round
        </Button>
        <Button variant="outline" onClick={() => draw(100)}>
          Draw 100 rounds
        </Button>
        <Button variant="outline" onClick={reset} disabled={result.sampleSize === 0}>
          Reset test
        </Button>
      </div>
      <p className="mt-3 text-sm text-muted-foreground">
        Changing the mode or favored entry resets the test.
      </p>
      <p aria-live="polite" className="mt-4 text-sm font-semibold">
        Rounds: {result.sampleSize}
        {lastWinner !== null && ` · Last winner: ${names[lastWinner]}`}
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <figure className="min-w-0 rounded-2xl border p-4">
          <figcaption className="font-display text-xl font-semibold">Wins by entry</figcaption>
          <p className="mt-2 text-sm text-muted-foreground">
            <span className="mr-3">
              <span className="text-teal-foreground">●</span> Observed
            </span>
            <span>
              <span className="text-cobalt">●</span> Expected with equal odds
            </span>
          </p>
          <ul className="mt-4 max-h-96 space-y-3 overflow-y-auto">
            {names.map((name, index) => (
              <li key={index}>
                <p className="break-words text-sm font-semibold">
                  {index + 1}. {name} · {(((weights[index] ?? 1) / totalWeight) * 100).toFixed(1)}%
                  draw chance
                </p>
                <div className="mt-1 grid grid-cols-[1fr_5rem] items-center gap-x-3 gap-y-1 text-right font-mono text-xs">
                  <div aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-teal transition-[width] motion-reduce:transition-none"
                      style={{ width: `${(100 * (counts[index] ?? 0)) / chartMax}%` }}
                    />
                  </div>
                  <span aria-label={`Observed ${counts[index]}`}>{counts[index]}</span>
                  <div aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-cobalt transition-[width] motion-reduce:transition-none"
                      style={{ width: `${(100 * expected) / chartMax}%` }}
                    />
                  </div>
                  <span aria-label={`Expected ${expected.toFixed(2)}`}>{expected.toFixed(2)}</span>
                </div>
              </li>
            ))}
          </ul>
        </figure>

        <div className="min-w-0 rounded-2xl border p-4">
          <h4 className="font-display text-xl font-semibold">Pearson’s χ² calculation</h4>
          <p className="mt-2 font-mono text-sm">
            E = {result.sampleSize} / {names.length} = {expected.toFixed(2)}
          </p>
          <p className="mt-1 font-mono text-sm">χ² = Σ (O − E)² / E</p>
          <div className="mt-3 max-h-60 overflow-auto">
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 bg-card">
                <tr className="border-b">
                  <th scope="col" className="p-2">
                    Entry
                  </th>
                  <th scope="col" className="p-2">
                    Contribution (O − E)² / E
                  </th>
                </tr>
              </thead>
              <tbody>
                {names.map((name, index) => (
                  <tr key={index} className="border-b">
                    <th scope="row" className="break-all p-2 font-medium">
                      {index + 1}. {name}
                    </th>
                    <td className="p-2 font-mono">
                      {expected > 0
                        ? `(${counts[index]} − ${expected.toFixed(2)})² / ${expected.toFixed(2)} = ${(((counts[index] ?? 0) - expected) ** 2 / expected).toFixed(3)}`
                        : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 font-mono text-sm font-semibold">
            χ² = {result.sampleSize ? result.statistic.toFixed(3) : "—"} · df ={" "}
            {result.degreesOfFreedom} · p {ready && (result.pValue ?? 1) < 0.0001 ? "" : "= "}
            {ready ? formatPValue(result.pValue) : "—"}
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            {ready
              ? (result.pValue ?? 1) < ALPHA
                ? "Reject equal odds at α = 0.05."
                : "Insufficient evidence to reject equal odds at α = 0.05."
              : `Run at least ${5 * names.length} rounds to reach 5 expected wins per entry and interpret the p-value.`}
          </p>
        </div>
      </div>
    </section>
  );
}
