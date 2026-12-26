"use client";

import { PenIcon } from "lucide-react";
import { useMemo } from "react";
import type { IListItem } from "@/entities/media/model/convex/constants";
import type { TMediaModifyFormValues } from "@/features/media-modify/model/helpers";
import { MediaModifyForm } from "@/features/media-modify/ui/media-modify-form";
import { Dialog, DialogTrigger } from "@/shared/ui/dialog";
import { DropdownMenuItem } from "@/shared/ui/dropdown-menu";
import { mapListItemToFormValues } from "./model/edit-media.mapper";
import { useEditMedia } from "./model/use-edit-media";

interface IEditMediaProps {
  mediaItem: IListItem;
}

const EditMedia = ({ mediaItem }: IEditMediaProps) => {
  const editUnity = useEditMedia();

  const initialValues = useMemo(
    () => mapListItemToFormValues(mediaItem),
    [mediaItem]
  );

  const onSubmit = (data: TMediaModifyFormValues) => {
    editUnity(mediaItem._id, data);
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <DropdownMenuItem
          aria-label="Редагувати медіа"
          className="cursor-pointer"
          onSelect={(e) => e.preventDefault()}
        >
          <PenIcon className="mr-2 h-4 w-4" />
          Редагувати
        </DropdownMenuItem>
      </DialogTrigger>
      <MediaModifyForm
        initialValues={initialValues}
        onSubmit={onSubmit}
        variant="edit"
      />
    </Dialog>
  );
};

export { EditMedia };
