import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/shared/ui/alert-dialog";

interface IUnsavedChangesDialogProps {
  isCreateForm: boolean;
  onDiscard: () => void;
  onOpenChange: (open: boolean) => void;
  open: boolean;
}

/** Asked when the form is closed with changes that were not saved. */
export const UnsavedChangesDialog = ({
  isCreateForm,
  open,
  onOpenChange,
  onDiscard,
}: IUnsavedChangesDialogProps) => (
  <AlertDialog onOpenChange={onOpenChange} open={open}>
    <AlertDialogContent className="w-[90%] rounded-md md:w-full md:max-w-md">
      <AlertDialogHeader>
        <AlertDialogTitle>Є незбережені зміни</AlertDialogTitle>
        <AlertDialogDescription>
          {isCreateForm
            ? "Тайтл ще не додано. Якщо вийти зараз, усе введене буде втрачено."
            : "Якщо вийти зараз, зміни буде втрачено."}
        </AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter className="gap-2 sm:space-x-0">
        <AlertDialogCancel className="mt-0 sm:flex-1">
          Повернутись
        </AlertDialogCancel>
        <AlertDialogAction className="sm:flex-1" onClick={onDiscard}>
          Вийти без збереження
        </AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
);
