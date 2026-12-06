import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Dices,
  FlaskConical,
  ListMusic,
  ShieldCheck,
  Ticket,
} from "lucide-react";

import { DiceFace } from "@/components/lab/dice-face";
import { DiceLab } from "@/components/lab/dice-lab";
import { PlaylistLab } from "@/components/lab/playlist-lab";
import { RaffleLab } from "@/components/lab/raffle-lab";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "RNG Testing — Interactive experiments in randomness" },
      {
        name: "description",
        content:
          "Explore statistical randomness with fair and rigged dice, a weighted music playlist, and fair and weighted raffle draws. Live charts and chi-square tests included.",
      },
      { property: "og:title", content: "RNG Testing — Interactive experiments in randomness" },
      {
        property: "og:description",
        content:
          "Roll, shuffle, draw, and see what randomness leaves behind in three hands-on browser experiments.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const NAV_ITEMS = [
  { id: "overview", label: "Overview" },
  { id: "dice", label: "Dice test" },
  { id: "playlist", label: "Playlist test" },
  { id: "raffle", label: "Raffle draw" },
  { id: "method", label: "The method" },
] as const;

function SiteHeader() {
  const [activeSection, setActiveSection] = useState("overview");

  useEffect(() => {
    const sections = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(
      (section): section is HTMLElement => section !== null,
    );
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target.id) setActiveSection(visible.target.id);
      },
      { rootMargin: "-18% 0px -62% 0px", threshold: [0, 0.1, 0.3] },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  return (
    <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-5 gap-y-2 px-5 py-3 sm:px-8 lg:h-20 lg:flex-nowrap lg:py-0">
        <a
          href="#overview"
          className="flex shrink-0 items-center gap-3"
          aria-label="RNG Testing home"
        >
          <span className="grid size-10 grid-cols-2 gap-1 rounded-xl border-2 border-foreground bg-lemon p-2 shadow-[2px_2px_0_var(--color-foreground)]">
            <span className="rounded-full bg-foreground" />
            <span className="rounded-full border border-foreground" />
            <span className="rounded-full border border-foreground" />
            <span className="rounded-full bg-foreground" />
          </span>
          <span className="font-display text-xl font-bold tracking-[-0.04em]">RNG Testing</span>
        </a>

        <nav
          aria-label="Page sections"
          className="order-3 flex w-full gap-1 overflow-x-auto pb-1 lg:order-0 lg:ml-auto lg:w-auto lg:pb-0"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              aria-current={activeSection === item.id ? "location" : undefined}
              className={cn(
                "shrink-0 rounded-full px-3.5 py-2.5 text-sm font-semibold transition-colors",
                activeSection === item.id
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <Button asChild className="ml-auto hidden sm:inline-flex lg:ml-0">
          <a href="#dice">
            Start testing <ArrowDown />
          </a>
        </Button>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section id="overview" className="lab-grid scroll-mt-36 overflow-hidden border-b">
      <div className="mx-auto max-w-7xl px-5 pb-16 pt-16 sm:px-8 sm:pb-20 sm:pt-24">
        <div className="grid items-center gap-14 lg:grid-cols-[1.08fr_0.92fr] lg:gap-16">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border bg-card px-4 py-2 font-mono text-[11px] font-medium uppercase tracking-[0.16em] shadow-sm">
              <FlaskConical className="size-4 text-coral" />A field guide to randomness
            </div>
            <h1 className="mt-7 max-w-4xl font-display text-[clamp(3.6rem,8vw,7.6rem)] font-semibold leading-[0.88] tracking-[-0.065em]">
              Chance leaves a{" "}
              <span className="relative inline-block text-cobalt">
                fingerprint.
                <svg
                  className="absolute -bottom-3 left-0 w-full text-coral"
                  viewBox="0 0 400 22"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M4 15C90 3 274 4 396 12"
                    stroke="currentColor"
                    strokeWidth="8"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>
            <p className="mt-9 max-w-xl text-lg leading-8 text-muted-foreground sm:text-xl">
              Roll dice, shuffle songs, and draw names. Then use live distributions and a chi-square
              test to separate ordinary luck from a loaded system.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="xl" variant="coral">
                <a href="#dice">
                  Run the dice test <ArrowRight />
                </a>
              </Button>
              <Button asChild size="xl" variant="outline">
                <a href="#method">How the test works</a>
              </Button>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-muted-foreground">
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="size-4 text-teal" />
                Runs in your browser
              </span>
              <span>No sign-in</span>
              <span>No uploads</span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-lg lg:mx-0">
            <div
              className="absolute -right-6 -top-8 size-32 rounded-full bg-lemon"
              aria-hidden="true"
            />
            <div
              className="absolute -bottom-8 -left-8 size-28 rounded-full border-[18px] border-teal"
              aria-hidden="true"
            />
            <div className="lab-outline relative rotate-2 rounded-3xl bg-card p-6 sm:p-8">
              <div className="flex items-center justify-between border-b pb-5">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.17em] text-muted-foreground">
                    Specimen 001
                  </p>
                  <p className="mt-1 font-display text-xl font-semibold">The fairness check</p>
                </div>
                <span className="rounded-full bg-coral-soft px-3 py-1.5 font-mono text-[10px] font-medium uppercase tracking-wider text-coral-foreground">
                  Under test
                </span>
              </div>

              <div className="my-9 flex items-end justify-center gap-5 sm:gap-8">
                <div className="-rotate-6 text-teal-foreground">
                  <DiceFace value={3} className="w-24 sm:w-32" />
                </div>
                <div className="rotate-6 text-coral-foreground">
                  <DiceFace value={6} className="w-24 sm:w-32" />
                </div>
              </div>

              <div className="rounded-2xl bg-foreground p-5 text-primary-foreground">
                <div className="flex items-center justify-between gap-4">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] opacity-65">
                    Observed vs. expected
                  </p>
                  <p className="font-mono text-xs text-lemon">χ² = Σ (O − E)² / E</p>
                </div>
                <div className="mt-5 flex h-24 items-end gap-2.5" aria-hidden="true">
                  {[42, 61, 48, 69, 55, 94].map((height, index) => (
                    <div
                      key={index}
                      className="flex h-full flex-1 items-end rounded-t-md bg-primary-foreground/10"
                    >
                      <div
                        className={cn("w-full rounded-t-md", index === 5 ? "bg-coral" : "bg-teal")}
                        style={{ height: `${height}%` }}
                      />
                    </div>
                  ))}
                </div>
              </div>
              <p className="mt-5 text-center text-sm text-muted-foreground">
                A distribution is a clue. The sample size gives it context.
              </p>
            </div>
          </div>
        </div>

        <nav aria-label="Jump to an experiment" className="mt-20 grid gap-4 md:grid-cols-3">
          {[
            {
              id: "dice",
              number: "01",
              title: "The dice test",
              text: "Fair vs. rigged, roll by roll.",
              icon: Dices,
              color: "bg-teal-soft",
            },
            {
              id: "playlist",
              number: "02",
              title: "The playlist test",
              text: "Spot the songs with extra weight.",
              icon: ListMusic,
              color: "bg-cobalt-soft",
            },
            {
              id: "raffle",
              number: "03",
              title: "The raffle draw",
              text: "Draw unique winners or test weighted odds.",
              icon: Ticket,
              color: "bg-coral-soft",
            },
          ].map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className="group flex items-center gap-4 rounded-2xl border bg-card p-5 shadow-sm transition-transform hover:-translate-y-1"
            >
              <span
                className={cn(
                  "flex size-14 shrink-0 items-center justify-center rounded-2xl",
                  item.color,
                )}
              >
                <item.icon className="size-6" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                  Experiment {item.number}
                </span>
                <span className="mt-0.5 block font-display text-xl font-semibold">
                  {item.title}
                </span>
                <span className="mt-1 block text-sm text-muted-foreground">{item.text}</span>
              </span>
              <ArrowUpRight className="size-5 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          ))}
        </nav>
      </div>
    </section>
  );
}

function MethodSection() {
  return (
    <section
      id="method"
      className="scroll-mt-28 border-t bg-foreground py-20 text-primary-foreground sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div>
            <div className="mb-5 flex items-center gap-3">
              <span className="flex size-11 items-center justify-center rounded-full bg-lemon font-mono text-sm text-lemon-foreground">
                04
              </span>
              <p className="font-mono text-xs uppercase tracking-[0.18em] opacity-60">The method</p>
            </div>
            <h2 className="font-display text-4xl font-semibold leading-[1.03] tracking-[-0.04em] sm:text-5xl lg:text-6xl">
              A hunch becomes a measurement.
            </h2>
            <p className="mt-5 max-w-lg text-lg leading-8 opacity-70">
              Statistical testing compares what happened with what a fair model would usually
              produce.
            </p>
            <div className="mt-8 rounded-3xl border border-primary-foreground/20 bg-primary-foreground/5 p-6">
              <p className="font-mono text-xs uppercase tracking-[0.15em] text-lemon">
                Pearson's chi-square
              </p>
              <p className="mt-5 font-display text-3xl tracking-tight sm:text-4xl">
                χ² = Σ (O − E)² / E
              </p>
              <div className="mt-5 grid grid-cols-2 gap-4 text-sm leading-6 opacity-70">
                <p>
                  <strong className="text-primary-foreground">O</strong> is the count you observed.
                </p>
                <p>
                  <strong className="text-primary-foreground">E</strong> is the count you expected.
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3 lg:pt-20">
            {[
              {
                number: "1",
                title: "Set the expectation",
                text: "For a fair six-sided die, each face should appear about one-sixth of the time.",
              },
              {
                number: "2",
                title: "Collect outcomes",
                text: "More observations make a persistent bias easier to distinguish from everyday variation.",
              },
              {
                number: "3",
                title: "Read the p-value",
                text: "Below 0.05 is evidence against the uniform model—not absolute proof of how it is rigged.",
              },
            ].map((step) => (
              <article
                key={step.number}
                className="rounded-3xl border border-primary-foreground/20 p-6"
              >
                <span className="font-display text-5xl font-semibold text-teal">{step.number}</span>
                <h3 className="mt-8 font-display text-2xl font-semibold">{step.title}</h3>
                <p className="mt-3 text-sm leading-6 opacity-65">{step.text}</p>
              </article>
            ))}
          </div>
        </div>
        <div className="mt-10 rounded-2xl border border-primary-foreground/20 p-5 text-sm leading-6 opacity-75">
          <strong className="text-primary-foreground">A useful caution:</strong> these demos teach
          distribution testing; they are not a cryptographic security audit. A passing result never
          proves that a random generator is safe or perfectly random.
        </div>
      </div>
    </section>
  );
}

function Index() {
  return (
    <div className="min-h-screen bg-background">
      <a
        href="#main-content"
        className="fixed left-4 top-3 z-[60] -translate-y-24 rounded-full bg-primary px-5 py-3 font-semibold text-primary-foreground focus:translate-y-0"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="main-content">
        <Hero />
        <DiceLab />
        <PlaylistLab />
        <RaffleLab />
        <MethodSection />
      </main>
      <footer className="border-t bg-lemon-soft">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 py-10 sm:px-8 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="font-display text-2xl font-bold tracking-[-0.04em]">RNG Testing</p>
            <p className="mt-1 text-sm text-muted-foreground">Randomness you can inspect.</p>
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold">
            <a className="hover:underline" href="#dice">
              Dice
            </a>
            <a className="hover:underline" href="#playlist">
              Playlist
            </a>
            <a className="hover:underline" href="#raffle">
              Raffle
            </a>
            <a className="hover:underline" href="#overview">
              Back to top ↑
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
