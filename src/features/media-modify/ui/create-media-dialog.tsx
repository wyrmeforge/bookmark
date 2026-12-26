"use client";

import { Dialog } from "@/shared/ui/dialog";
import { closeMediaDialog, useMediaDialog } from "../model/media-dialog";
import type { TMediaModifyFormValues } from "../model/schema";
import { useCreateMedia } from "../model/use-create-media";
import { MediaModifyForm } from "./media-modify-form";

/** The one "add title" dialog; open it with openCreateMedia(). */
export const CreateMediaDialog = () => {
  const mediaDialog = useMediaDialog();
  const createMedia = useCreateMedia();

  const isOpen = mediaDialog.type === "create";

  const onSubmit = async (data: TMediaModifyFormValues) => {
    if (await createMedia(data)) {
      closeMediaDialog();
    }
  };

  return (
    <Dialog onOpenChange={(open) => !open && closeMediaDialog()} open={isOpen}>
      {isOpen && (
        <MediaModifyForm
          initialValues={{ status: mediaDialog.initialStatus ?? "scheduled" }}
          key={mediaDialog.session}
          onSubmit={onSubmit}
          variant="create"
        />
      )}
    </Dialog>
  );
};
