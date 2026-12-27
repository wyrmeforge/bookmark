"use client";

import { Dialog } from "@/shared/ui/dialog";
import {
  closeMediaDialog,
  openCreateMedia,
  useMediaDialog,
} from "../model/media-dialog";
import type { TMediaModifyFormValues } from "../model/schema";
import { useCreateMedia } from "../model/use-create-media";
import type { IMediaModifySubmitOptions } from "./media-modify-form";
import { MediaModifyForm } from "./media-modify-form";

/** The one "add title" dialog; open it with openCreateMedia(). */
export const CreateMediaDialog = () => {
  const mediaDialog = useMediaDialog();
  const createMedia = useCreateMedia();

  const isOpen = mediaDialog.type === "create";

  const onSubmit = async (
    data: TMediaModifyFormValues,
    { addAnother }: IMediaModifySubmitOptions
  ) => {
    if (!(await createMedia(data))) {
      return;
    }
    // a new session remounts a clean form; the chosen status carries over
    if (addAnother) {
      openCreateMedia(data.status);
    } else {
      closeMediaDialog();
    }
  };

  return (
    <Dialog onOpenChange={(open) => !open && closeMediaDialog()} open={isOpen}>
      {isOpen && (
        <MediaModifyForm
          initialValues={{
            status: mediaDialog.initialStatus ?? "scheduled",
            ...(mediaDialog.initialMedia && {
              unity_info: mediaDialog.initialMedia,
            }),
          }}
          key={mediaDialog.session}
          onSubmit={onSubmit}
          variant="create"
        />
      )}
    </Dialog>
  );
};
