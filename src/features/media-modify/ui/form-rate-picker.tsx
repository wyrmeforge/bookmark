import { useFormContext } from "react-hook-form";
import { RateBar } from "@/entities/media";
import { FormField, FormItem, FormLabel } from "@/shared/ui/form";
import type { TMediaModifyFormValues } from "../model/schema";

interface IFormRatePickerProps {
  /** A second click on the chosen rate clears it. */
  clearable: boolean;
}

/** Rate 1–10 as one bar: the big number shows it, a click on a segment sets it. */
export const FormRatePicker = ({ clearable }: IFormRatePickerProps) => {
  const { control } = useFormContext<TMediaModifyFormValues>();

  return (
    <FormField
      control={control}
      name="rate"
      render={({ field }) => (
        <FormItem>
          <RateBar
            clearable={clearable}
            label={
              <FormLabel className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
                Оцінка
              </FormLabel>
            }
            onChange={field.onChange}
            value={field.value}
          />
        </FormItem>
      )}
    />
  );
};
