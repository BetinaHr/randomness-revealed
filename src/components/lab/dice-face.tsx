import { cn } from "@/lib/utils";

const PIP_POSITIONS: Record<number, number[]> = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

interface DiceFaceProps {
  value: number;
  className?: string;
  label?: string;
}

export function DiceFace({ value, className, label }: DiceFaceProps) {
  const activePips = PIP_POSITIONS[value] ?? PIP_POSITIONS[1] ?? [];
  return (
    <div
      className={cn(
        "grid aspect-square w-24 grid-cols-3 grid-rows-3 rounded-2xl border-2 border-current bg-card p-4 shadow-lab sm:w-28",
        className,
      )}
      role="img"
      aria-label={label ?? `Die showing ${value}`}
    >
      {Array.from({ length: 9 }, (_, index) => (
        <span
          key={index}
          className={cn(
            "size-2.5 place-self-center rounded-full bg-current sm:size-3",
            !activePips.includes(index) && "opacity-0",
          )}
        />
      ))}
    </div>
  );
}
