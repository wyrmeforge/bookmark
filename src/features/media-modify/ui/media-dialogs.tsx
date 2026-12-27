"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { useMediaDialog } from "../model/media-dialog";

// The forms, their validation and the AniList search load only when a dialog
// first opens, not with every page.
const CreateMediaDialog = dynamic(() =>
  import("./create-media-dialog").then((mod) => mod.CreateMediaDialog)
);
const EditMediaDialog = dynamic(() =>
  import("./edit-media-dialog").then((mod) => mod.EditMediaDialog)
);

/**
 * The "add title" and "edit title" dialogs. Each stays mounted after its first
 * open, so closing still animates and a second open needs no download.
 */
export const MediaDialogs = () => {
  const { type } = useMediaDialog();
  const [hasCreate, setHasCreate] = useState(false);
  const [hasEdit, setHasEdit] = useState(false);

  if (type === "create" && !hasCreate) {
    setHasCreate(true);
  }
  if (type === "edit" && !hasEdit) {
    setHasEdit(true);
  }

  return (
    <>
      {hasCreate && <CreateMediaDialog />}
      {hasEdit && <EditMediaDialog />}
    </>
  );
};
