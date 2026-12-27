import * as ToggleGroup from "@radix-ui/react-toggle-group";
import type { ReactNode } from "react";
import { useState } from "react";
import { cn } from "@/shared/lib/utils";
import { getRateTier } from "../config/rate-tiers";

const RATES = Array.from({ length: 10 }, (_, i) => i + 1);

interface RateBarProps {
  /** A second click on the chosen rate clears it. */
  clearable: boolean;
  /** The heading on the left, such as the form's label. */
  label: ReactNode;
  onChange: (rate: number | undefined) => void;
  value?: number;
}

/** Rate 1–10 as one bar: the big number shows it, a click on a segment sets it. */
export const RateBar = ({
  clearable,
  label,
  onChange,
  value,
}: RateBarProps) => {
  const [hovered, setHovered] = useState<number | null>(null);

  const shown = hovered ?? value ?? 0;
  const tier = getRateTier(shown);
  const isPreview = hovered !== null;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-end justify-between gap-2">
        {label}
        <div className="flex items-baseline gap-2 leading-none">
          <span
            className={cn("text-xs font-medium transition-colors", tier.text, {
              "opacity-70": isPreview,
            })}
          >
            {tier.label}
          </span>
          <span className="tabular-nums">
            <span
              className={cn(
                "animate-in zoom-in-75 inline-block w-[2ch] text-right text-2xl font-semibold transition-colors duration-200",
                tier.text,
                { "opacity-70": isPreview }
              )}
              key={shown}
            >
              {shown}
            </span>
            <span className="text-muted-foreground text-sm"> / 10</span>
          </span>
        </div>
      </div>
      <ToggleGroup.Root
        aria-label="Оцінка"
        className="flex gap-1"
        onMouseLeave={() => setHovered(null)}
        onValueChange={(next) => {
          if (next) {
            onChange(Number(next));
          } else if (clearable) {
            onChange(undefined);
          }
        }}
        type="single"
        value={value ? String(value) : ""}
      >
        {RATES.map((rate) => {
          const isFilled = rate <= shown;

          return (
            <ToggleGroup.Item
              aria-label={`${rate} з 10`}
              className="group focus-visible:ring-ring flex h-7 flex-1 items-center rounded-sm focus-visible:ring-2 focus-visible:outline-hidden"
              key={rate}
              onMouseEnter={() => setHovered(rate)}
              title={`${rate} / 10`}
              value={String(rate)}
            >
              <span
                className={cn(
                  "h-2 w-full rounded-full transition-all duration-200 group-hover:h-3",
                  isFilled ? [tier.bar, tier.glow] : "bg-muted",
                  { "opacity-70": isFilled && isPreview }
                )}
                style={{
                  transitionDelay: isPreview ? "0ms" : `${rate * 15}ms`,
                }}
              />
            </ToggleGroup.Item>
          );
        })}
      </ToggleGroup.Root>
    </div>
  );
};
