import { useState } from "react";
import { getRateTier } from "@/entities/media";
import { cn } from "@/shared/lib/utils";
import { DropdownMenuItem } from "@/shared/ui/dropdown-menu";

const RATES = Array.from({ length: 10 }, (_, i) => i + 1);

interface IRateMenuPickerProps {
  onChange: (rate: number) => void;
  rate: number;
}

/**
 * Sets the rate without opening the edit form: the same 1–10 bar, hover
 * previews, a click sets it and keeps the menu open.
 */
const RateMenuPicker = ({ rate, onChange }: IRateMenuPickerProps) => {
  const [value, setValue] = useState(rate);
  const [prevRate, setPrevRate] = useState(rate);
  const [hovered, setHovered] = useState<number | null>(null);

  if (rate !== prevRate) {
    setPrevRate(rate);
    setValue(rate);
  }

  const shown = hovered ?? value;
  const tier = getRateTier(shown);
  const isPreview = hovered !== null;

  const select = (next: number) => (e: Event) => {
    e.preventDefault();
    if (next !== value) {
      setValue(next);
      onChange(next);
    }
  };

  return (
    <div className="px-2 py-1.5">
      <div className="flex items-baseline gap-2">
        <span className="text-muted-foreground text-xs">Оцінка</span>
        <span
          className={cn(
            "ml-auto text-xs font-medium transition-colors",
            tier.text,
            { "opacity-70": isPreview }
          )}
        >
          {tier.label}
        </span>
        <span
          className={cn(
            "w-[2ch] text-right text-sm font-semibold tabular-nums transition-colors",
            tier.text,
            { "opacity-70": isPreview }
          )}
        >
          {shown || "–"}
        </span>
      </div>
      <div
        className="mt-1.5 flex gap-0.5"
        onPointerLeave={() => setHovered(null)}
        role="radiogroup"
      >
        {RATES.map((r) => {
          const isFilled = r <= shown;

          return (
            <DropdownMenuItem
              aria-checked={r === value}
              aria-label={`${r} з 10`}
              className="group h-6 flex-1 cursor-pointer rounded-sm p-0 focus:bg-transparent focus-visible:ring-1 focus-visible:ring-white/40"
              key={r}
              onPointerEnter={() => setHovered(r)}
              onSelect={select(r)}
              role="menuitemradio"
              title={`${r} / 10`}
            >
              <span
                className={cn(
                  "h-1.5 w-full rounded-full transition-all duration-150 group-hover:h-2.5",
                  isFilled ? [tier.bar, tier.glow] : "bg-muted",
                  { "opacity-70": isFilled && isPreview }
                )}
              />
            </DropdownMenuItem>
          );
        })}
      </div>
    </div>
  );
};

export { RateMenuPicker };
