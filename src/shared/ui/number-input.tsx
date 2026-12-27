import { MinusIcon, PlusIcon } from "lucide-react";
import { useCallback } from "react";
import { cn } from "@/shared/lib/utils";

type NumberInputProps = {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  label?: string;
  hideMaxValue?: boolean;
  placeholder?: string;
  disabled?: boolean;
};

const stepButtonClass =
  "text-muted-foreground hover:bg-muted hover:text-foreground flex h-full w-10 shrink-0 items-center justify-center transition-colors disabled:pointer-events-none disabled:opacity-40";

/** [−] value / max [+] in one bordered row; the value can be typed too. */
export function NumberInput({
  value,
  onChange,
  min = 0,
  hideMaxValue,
  max = Number.POSITIVE_INFINITY,
  step = 1,
  label,
  placeholder = "-",
  disabled,
}: NumberInputProps) {
  const changeValue = useCallback(
    (delta: number) => {
      const next = Math.min(max, Math.max(min, value + delta));
      onChange(next);
    },
    [value, onChange, min, max]
  );

  const showMax = !hideMaxValue && Number.isFinite(max);

  return (
    <div
      className={cn(
        "border-input bg-background focus-within:ring-ring flex h-10 w-full items-stretch overflow-hidden rounded-md border focus-within:ring-1",
        { "opacity-50": disabled }
      )}
    >
      <button
        aria-label="Менше"
        className={stepButtonClass}
        disabled={disabled || value <= min}
        onClick={() => changeValue(-step)}
        type="button"
      >
        <MinusIcon size={16} />
      </button>
      <div className="flex min-w-0 flex-1 items-center justify-center gap-1 text-sm">
        <input
          aria-label={label}
          className="w-full min-w-0 bg-transparent text-center tabular-nums outline-hidden disabled:cursor-not-allowed"
          disabled={disabled}
          inputMode="numeric"
          onChange={(e) => {
            const num = Number(e.target.value);
            if (!Number.isNaN(num)) onChange(num);
          }}
          onFocus={(e) => e.target.select()}
          placeholder={placeholder}
          style={showMax ? { width: `${String(max).length + 1}ch` } : undefined}
          type="text"
          value={value}
        />
        {showMax && (
          <span
            aria-hidden="true"
            className="text-muted-foreground shrink-0 tabular-nums"
          >
            / {max}
          </span>
        )}
      </div>
      <button
        aria-label="Більше"
        className={stepButtonClass}
        disabled={disabled || value >= max}
        onClick={() => changeValue(step)}
        type="button"
      >
        <PlusIcon size={16} />
      </button>
    </div>
  );
}
