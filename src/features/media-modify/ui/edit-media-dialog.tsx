"use client";

import { api } from "@convex/api";
import { useQuery } from "convex/react";
import { useEffect } from "react";
import { toast } from "sonner";
import { Dialog } from "@/shared/ui/dialog";
import { mapListItemToFormValues } from "../model/edit-media.mapper";
import { closeMediaDialog, useMediaDialog } from "../model/media-dialog";
import type { TMediaModifyFormValues } from "../model/schema";
import { useEditMedia } from "../model/use-edit-media";
import { MediaModifyForm } from "./media-modify-form";

/** The one "edit title" dialog; open it with openEditMedia(id). */
export const EditMediaDialog = () => {
  const mediaDialog = useMediaDialog();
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
  }, [itemId, item]);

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
