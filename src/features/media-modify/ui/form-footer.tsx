import { Button } from "@/shared/ui/button";
import { DialogFooter } from "@/shared/ui/dialog";

export const ADD_ANOTHER_ACTION = "add-another";

interface IFormFooterProps {
  isCreateForm: boolean;
  isSubmitting: boolean;
  /** Closes the form, asking first if there are unsaved changes. */
  onCancel: () => void;
}

export const FormFooter = ({
  isCreateForm,
  isSubmitting,
  onCancel,
}: IFormFooterProps) => (
  <DialogFooter className="border-muted bg-background sticky bottom-0 flex flex-row gap-2 border-t p-4">
    <button
      className="border-muted w-full rounded-md border px-4 py-2 text-sm font-medium transition-colors hover:text-red-800"
      onClick={onCancel}
      type="button"
    >
      Скасувати
    </button>
    {isCreateForm && (
      <Button
        className="w-full"
        data-action={ADD_ANOTHER_ACTION}
        disabled={isSubmitting}
        type="submit"
        variant="outline"
      >
        Додати ще
      </Button>
    )}
    <Button className="w-full" disabled={isSubmitting} type="submit">
      {isCreateForm ? "Додати" : "Зберегти"}
    </Button>
  </DialogFooter>
);
