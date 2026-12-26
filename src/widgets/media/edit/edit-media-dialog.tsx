"use client";

import { api } from "@convex/api";
import { useQuery } from "convex/react";
import { useEffect } from "react";
import { toast } from "sonner";
import type { TMediaModifyFormValues } from "@/features/media-modify/model/helpers";
import { MediaModifyForm } from "@/features/media-modify/ui/media-modify-form";
import { useAppState } from "@/shared/lib/app-state-provider";
import { Dialog } from "@/shared/ui/dialog";
import { mapListItemToFormValues } from "./model/edit-media.mapper";
import { useEditMedia } from "./model/use-edit-media";

/** The one "edit title" dialog; open it with useAppState().openEdit(id). */
export const EditMediaDialog = () => {
  const { mediaDialog, closeMediaDialog } = useAppState();
  const editMedia = useEditMedia();

  const itemId = mediaDialog.type === "edit" ? mediaDialog.itemId : null;
  const item = useQuery(
    api.lists.getListItemById,
    itemId ? { id: itemId } : "skip"
  );

  // the item was deleted (or never was the user's): nothing to edit
  useEffect(() => {
    if (itemId && item === null) {
      toast.error("Запис не знайдено", {
        description: "Можливо, його вже видалено.",
      });
      closeMediaDialog();
    }
  }, [itemId, item, closeMediaDialog]);

  const onSubmit = async (data: TMediaModifyFormValues) => {
    if (itemId && (await editMedia(itemId, data))) {
      closeMediaDialog();
    }
  };

  return (
    <Dialog
      onOpenChange={(open) => !open && closeMediaDialog()}
      open={Boolean(itemId && item)}
    >
      {itemId && item && (
        <MediaModifyForm
          initialValues={mapListItemToFormValues(item)}
          key={mediaDialog.session}
          onSubmit={onSubmit}
          variant="edit"
        />
      )}
    </Dialog>
  );
};
