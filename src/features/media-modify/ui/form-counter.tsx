import { MinusIcon, PlusIcon } from "lucide-react";
import { useController, useFormContext } from "react-hook-form";
import type { TMediaModifyFormValues } from "../model/schema";

type TCounterField = "watchedEpisodes" | "viewedCount";

interface IFormCounterProps {
  label: string;
  max?: number;
  name: TCounterField;
}

const roundButtonClass =
  "text-muted-foreground hover:text-foreground hover:bg-muted flex size-8 shrink-0 items-center justify-center rounded-full border transition-colors disabled:pointer-events-none disabled:opacity-30";

/** − big number + : the number can be typed too. */
export const FormCounter = ({
  label,
  max = Number.POSITIVE_INFINITY,
  name,
}: IFormCounterProps) => {
  const { control } = useFormContext<TMediaModifyFormValues>();
  const { field } = useController({ control, name });
  const value = Number(field.value) || 0;
  const setValue = (next: number) =>
    field.onChange(Math.min(max, Math.max(0, next)));

  return (
    <div className="flex items-center gap-1.5">
      <button
        aria-label={`${label}: менше`}
        className={roundButtonClass}
        disabled={value <= 0}
        onClick={() => setValue(value - 1)}
        type="button"
      >
        <MinusIcon size={14} />
      </button>
      <input
        aria-label={label}
        className="focus-visible:bg-muted w-[3ch] rounded-md bg-transparent text-center text-xl font-semibold tabular-nums outline-hidden"
        inputMode="numeric"
        onBlur={field.onBlur}
        onChange={(event) => {
          const next = Number(event.target.value);
          if (!Number.isNaN(next)) {
            setValue(next);
          }
        }}
        onFocus={(event) => event.target.select()}
        type="text"
        value={value}
      />
      <button
        aria-label={`${label}: більше`}
        className={roundButtonClass}
        disabled={value >= max}
        onClick={() => setValue(value + 1)}
        type="button"
      >
        <PlusIcon size={14} />
      </button>
    </div>
  );
};
