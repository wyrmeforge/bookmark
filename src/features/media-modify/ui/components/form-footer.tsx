import { Button } from "@/shared/ui/button";
import { DialogClose, DialogFooter } from "@/shared/ui/dialog";

interface IFormFooterProps {
  isCreateForm: boolean;
}

export const FormFooter = ({ isCreateForm }: IFormFooterProps) => (
  <DialogFooter className="border-muted bg-background sticky bottom-0 flex flex-row gap-2 border-t p-4">
    <DialogClose
      className="border-muted w-full rounded-md border px-4 py-2 text-sm font-medium transition-colors hover:text-red-800"
      type="button"
    >
      Скасувати
    </DialogClose>
    <Button className="w-full" type="submit">
      {isCreateForm ? "Додати" : "Змінити"}
    </Button>
  </DialogFooter>
);
