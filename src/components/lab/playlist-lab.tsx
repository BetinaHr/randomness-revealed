import { useMemo, useState } from "react";
import { ListMusic, Music2, Play, RotateCcw, Sparkles } from "lucide-react";

import { SectionHeading, Statistic } from "@/components/lab/section-heading";
import { Button } from "@/components/ui/button";
import { chiSquareGoodnessOfFit, formatPValue, randomIndex } from "@/lib/randomness";
import { cn } from "@/lib/utils";

const SONGS = [
  { title: "Citrus Sky", artist: "Neon Rivers", weight: 3 },
  { title: "Velstatic", artist: "June Arcade", weight: 1 },
  { title: "Slow Orbit", artist: "Satellites", weight: 1 },
  { title: "Peach Radio", artist: "Daybreak Club", weight: 1 },
  { title: "Midnight Ferry", artist: "Northbound", weight: 3 },
  { title: "Golden Hour", artist: "Luma", weight: 1 },
  { title: "Green Lines", artist: "Fieldnotes", weight: 1 },
  { title: "Afterglow", artist: "Pools", weight: 1 },
] as const;

const UNIFORM_PROBABILITIES = SONGS.map(() => 1 / SONGS.length);

export function PlaylistLab() {
  const [counts, setCounts] = useState<number[]>(() => SONGS.map(() => 0));
  const [lastIndex, setLastIndex] = useState<number | null>(null);
  const [playKey, setPlayKey] = useState(0);

  const test = useMemo(() => chiSquareGoodnessOfFit(counts, UNIFORM_PROBABILITIES), [counts]);
  const maxCount = Math.max(1, ...counts, ...test.expected);
  const expectedPerSong = test.expected[0] ?? 0;
  const currentSong = lastIndex === null ? null : SONGS[lastIndex];
  const mostPlayedIndex = test.sampleSize === 0 ? -1 : counts.indexOf(Math.max(...counts));
  const mostPlayed = SONGS[mostPlayedIndex];

  const playSongs = (amount: number) => {
    let latest = lastIndex;
    setCounts((current) => {
      const next = [...current];
      for (let play = 0; play < amount; play += 1) {
        latest = randomIndex(SONGS.map((song) => song.weight));
        next[latest] = (next[latest] ?? 0) + 1;
      }
      return next;
    });
    setLastIndex(latest);
    setPlayKey((key) => key + 1);
  };

  const reset = () => {
    setCounts(SONGS.map(() => 0));
    setLastIndex(null);
    setPlayKey(0);
  };

  return (
    <section id="playlist" className="scroll-mt-28 border-t bg-teal-soft/35 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          number="02"
          eyebrow="The playlist experiment"
          title="Is your shuffle really shuffling?"
          description="This playlist has eight songs, but two have triple the selection weight. Coral bars mark the boosted tracks; cobalt bars mark the others. Play a few batches and the pattern becomes hard to miss."
          aside={
            <div className="inline-flex items-center gap-3 rounded-full border bg-card px-5 py-3 text-sm font-semibold shadow-sm">
              <ListMusic className="size-5 text-cobalt" />8 tracks · 2 quietly boosted
            </div>
          }
        />

        <div className="grid gap-6 lg:grid-cols-[0.72fr_1.28fr]">
          <div className="flex flex-col rounded-3xl border bg-foreground p-6 text-primary-foreground shadow-lift sm:p-8">
            <div className="flex items-center justify-between">
              <p className="font-mono text-xs uppercase tracking-[0.17em] opacity-65">
                Now playing
              </p>
              <span className="flex size-11 items-center justify-center rounded-full bg-lemon text-lemon-foreground">
                <Music2 className="size-5" />
              </span>
            </div>

            <div key={playKey} className="animate-result-in my-10">
              {currentSong ? (
                <>
                  <p className="font-display text-4xl font-semibold leading-tight tracking-[-0.035em] sm:text-5xl">
                    {currentSong.title}
                  </p>
                  <p className="mt-3 text-lg opacity-70">{currentSong.artist}</p>
                  <span
                    className={cn(
                      "mt-6 inline-flex rounded-full px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider",
                      currentSong.weight > 1
                        ? "bg-coral text-coral-foreground"
                        : "bg-teal text-teal-foreground",
                    )}
                  >
                    {currentSong.weight > 1 ? "Boosted · 3× weight" : "Standard · 1× weight"}
                  </span>
                </>
              ) : (
                <>
                  <p className="font-display text-4xl font-semibold leading-tight tracking-[-0.035em]">
                    Ready when you are.
                  </p>
                  <p className="mt-3 leading-7 opacity-70">
                    Press play to make the first weighted selection.
                  </p>
                </>
              )}
            </div>

            <div className="mt-auto space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <Button size="lg" variant="coral" onClick={() => playSongs(1)}>
                  <Play /> Play next
                </Button>
                <Button size="lg" variant="secondary" onClick={() => playSongs(50)}>
                  +50 plays
                </Button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Button size="lg" variant="secondary" onClick={() => playSongs(500)}>
                  +500 plays
                </Button>
                <Button size="lg" variant="inverse" onClick={reset}>
                  <RotateCcw /> Reset
                </Button>
              </div>
            </div>
            <p className="mt-6 text-xs leading-5 opacity-60" aria-live="polite">
              {test.sampleSize.toLocaleString()} total plays. Every selection is independent.
            </p>
          </div>

          <div className="rounded-3xl border bg-card p-5 shadow-lift sm:p-7">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.15em] text-muted-foreground">
                  Selection frequency
                </p>
                <h3 className="mt-1 font-display text-2xl font-semibold">
                  The late-night rotation
                </h3>
              </div>
              <div className="flex flex-wrap gap-3 text-xs font-semibold">
                <span className="inline-flex items-center gap-2">
                  <span className="size-3 rounded-full bg-coral" />
                  Boosted
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="size-3 rounded-full bg-cobalt" />
                  Standard
                </span>
              </div>
            </div>

            <div
              className="mt-7 space-y-4"
              role="img"
              aria-label={`Playlist selection counts: ${SONGS.map((song, index) => `${song.title} ${counts[index] ?? 0}`).join(", ")}`}
            >
              {SONGS.map((song, index) => {
                const count = counts[index] ?? 0;
                const boosted = song.weight > 1;
                return (
                  <div
                    key={song.title}
                    className="grid items-center gap-2 sm:grid-cols-[150px_1fr_42px] sm:gap-4"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold">{song.title}</p>
                      <p className="truncate text-xs text-muted-foreground">{song.artist}</p>
                    </div>
                    <div className="relative h-5 overflow-visible rounded-full bg-muted">
                      <div
                        className={cn(
                          "h-full rounded-full transition-[width] duration-500",
                          boosted ? "bg-coral" : "bg-cobalt",
                        )}
                        style={{ width: `${(count / maxCount) * 100}%` }}
                      />
                      {expectedPerSong > 0 && (
                        <span
                          className="absolute -top-1 h-7 w-0.5 bg-foreground/55"
                          style={{ left: `${(expectedPerSong / maxCount) * 100}%` }}
                          title={`Uniform expectation: ${expectedPerSong.toFixed(1)}`}
                        />
                      )}
                    </div>
                    <span className="text-right font-mono text-sm tabular-nums">{count}</span>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 flex items-center gap-2 text-xs text-muted-foreground">
              <span className="h-4 w-0.5 bg-foreground/55" />
              Tick marks show the count expected from a perfectly uniform shuffle.
            </div>

            <div className="mt-6 grid grid-cols-3 gap-3 border-t pt-6">
              <Statistic label="Total plays" value={test.sampleSize.toLocaleString()} />
              <Statistic label="Most played" value={mostPlayed?.title ?? "—"} />
              <Statistic label="Uniform test p" value={formatPValue(test.pValue)} />
            </div>
            <div className="mt-4 flex gap-3 rounded-2xl bg-lemon-soft p-4 text-lemon-foreground">
              <Sparkles className="mt-0.5 size-4 shrink-0" />
              <p className="text-xs leading-5">
                The boosted songs are not “luckier.” Their larger weights make them three times as
                likely on every selection.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
