import type {
  TMediaFilter,
  TMediaId,
  TMediaStatus,
} from "@/entities/media/model/convex/constants";

/** Which media dialog is open. `session` changes on every open so the form remounts fresh. */
export type MediaDialogState =
  | { type: "closed"; session: number }
  | { type: "create"; session: number; initialStatus?: TMediaStatus }
  | { type: "edit"; session: number; itemId: TMediaId };

export interface IAppState {
  currentFilter: TMediaFilter;
  mediaDialog: MediaDialogState;
}

export interface IAppStateContextProps extends IAppState {
  closeMediaDialog: () => void;
  openCreate: (initialStatus?: TMediaStatus) => void;
  openEdit: (itemId: TMediaId) => void;
  toggleCreate: () => void;
  updateFilter: (filter: TMediaFilter) => void;
}

export type AppStateAction =
  | { type: "UPDATE_FILTER"; payload: TMediaFilter }
  | { type: "OPEN_CREATE"; payload?: TMediaStatus }
  | { type: "OPEN_EDIT"; payload: TMediaId }
  | { type: "TOGGLE_CREATE" }
  | { type: "CLOSE_MEDIA_DIALOG" };
