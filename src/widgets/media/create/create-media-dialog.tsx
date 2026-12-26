"use client";

import type { TMediaModifyFormValues } from "@/features/media-modify/model/helpers";
import { MediaModifyForm } from "@/features/media-modify/ui/media-modify-form";
import { useAppState } from "@/shared/lib/app-state-provider";
import { Dialog } from "@/shared/ui/dialog";
import { useCreateMedia } from "./model/use-create-media";

/** The one "add title" dialog; open it with useAppState().openCreate(). */
export const CreateMediaDialog = () => {
  const { mediaDialog, closeMediaDialog } = useAppState();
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
