import { cn } from "@/shared/lib/utils";

interface TabCountProps {
  className?: string;
  delta: number;
  tick: number;
  value: number;
}

/** The count rolls in from below when it grows, from above when it shrinks. */
export const TabCount = ({ value, delta, tick, className }: TabCountProps) => (
  <span className={cn("inline-flex overflow-hidden tabular-nums", className)}>
    <span
      className={cn(
        tick > 0 && "animate-in fade-in duration-300",
        tick > 0 &&
          (delta > 0 ? "slide-in-from-bottom-3" : "slide-in-from-top-3")
      )}
      key={tick}
    >
      {value}
    </span>
  </span>
);

interface CountPopProps {
  accentClass: string;
  delta: number;
  tick: number;
}

/** The difference floats up from the corner of the tab and fades. */
export const CountPop = ({ delta, tick, accentClass }: CountPopProps) => {
  if (tick === 0 || delta === 0) {
    return null;
  }

  return (
    <span
      aria-hidden
      className={cn(
        "animate-count-pop pointer-events-none absolute top-0.5 right-1 text-[10px] font-semibold tabular-nums opacity-0",
        delta > 0 ? accentClass : "text-muted-foreground"
      )}
      key={tick}
    >
      {delta > 0 ? `+${delta}` : `−${-delta}`}
    </span>
  );
};
