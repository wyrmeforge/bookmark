import { useFormContext } from "react-hook-form";
import { StatusPicker } from "@/entities/media";
import { FormField, FormItem, FormLabel } from "@/shared/ui/form";
import type { TMediaModifyFormValues } from "../model/schema";

/** Status as a column of buttons: one click instead of open-then-pick. */
export const FormStatusPicker = () => {
  const { control } = useFormContext<TMediaModifyFormValues>();

  return (
    <FormField
      control={control}
      name="status"
      render={({ field }) => (
        <FormItem className="flex flex-col">
          <FormLabel>Статус</FormLabel>
          <StatusPicker onChange={field.onChange} value={field.value} />
        </FormItem>
      )}
    />
  );
};
