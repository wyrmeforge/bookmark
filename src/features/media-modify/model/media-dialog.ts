import { useSyncExternalStore } from "react";
import type { TMediaId, TMediaStatus } from "@/entities/media";
import type { TMediaModifyFormValues } from "./schema";

/** An AniList title chosen before the dialog opens, as the form holds it. */
export type TPickedMedia = TMediaModifyFormValues["unity_info"];

/** Which media dialog is open. `session` changes on every open so the form remounts fresh. */
export type MediaDialogState =
  | { type: "closed"; session: number }
  | {
      type: "create";
      session: number;
      initialStatus?: TMediaStatus;
      initialMedia?: TPickedMedia;
    }
  | { type: "edit"; session: number; itemId: TMediaId };

let state: MediaDialogState = { type: "closed", session: 0 };
const listeners = new Set<() => void>();

const setState = (next: MediaDialogState) => {
  state = next;
  for (const listener of listeners) {
    listener();
  }
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

const getSnapshot = () => state;

export const useMediaDialog = () =>
  useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

export const openCreateMedia = (
  initialStatus?: TMediaStatus,
  initialMedia?: TPickedMedia
) =>
  setState({
    type: "create",
    session: state.session + 1,
    initialStatus,
    initialMedia,
  });

export const openEditMedia = (itemId: TMediaId) =>
  setState({ type: "edit", session: state.session + 1, itemId });

export const closeMediaDialog = () =>
  setState({ type: "closed", session: state.session });
