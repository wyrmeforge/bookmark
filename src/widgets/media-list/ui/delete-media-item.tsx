"use client";

import type { TMediaId } from "@/entities/media";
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
import { useDeleteMedia } from "../model/use-delete-media";

interface IDeleteMediaDialogProps {
  id: TMediaId;
  name: string;
  onOpenChange: (open: boolean) => void;
  open: boolean;
}

/** Lives beside the card menu, not inside it, so closing the menu keeps it open. */
const DeleteMediaDialog = ({
  id,
  name,
  open,
  onOpenChange,
}: IDeleteMediaDialogProps) => {
  const { deleteMedia } = useDeleteMedia();

  return (
    <AlertDialog onOpenChange={onOpenChange} open={open}>
      <AlertDialogContent className="w-[90%] rounded-md md:w-full">
        <AlertDialogHeader>
          <AlertDialogTitle>Видалити «{name}»?</AlertDialogTitle>
          <AlertDialogDescription>
            Цю дію неможливо скасувати. Тайтл буде остаточно видалено зі списку.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Скасувати</AlertDialogCancel>
          <AlertDialogAction onClick={() => deleteMedia(id)}>
            Видалити
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export { DeleteMediaDialog };
