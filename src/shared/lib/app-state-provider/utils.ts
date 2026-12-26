import type { TMediaFilter } from "@/entities/media/model/convex/constants";
import { LIST_FILTERS } from "@/entities/media/model/convex/constants";
import { StorageKeys } from "@/shared/enums/storage";
import type { AppStateAction, IAppState } from "./types";

const DEFAULT_FILTER: TMediaFilter = "all";

const readStoredFilter = (): TMediaFilter => {
  if (typeof window === "undefined") {
    return DEFAULT_FILTER;
  }
  try {
    const stored = localStorage.getItem(StorageKeys.LastStatusFilter);
    return LIST_FILTERS.find((filter) => filter === stored) ?? DEFAULT_FILTER;
  } catch {
    return DEFAULT_FILTER;
  }
};

export const storeFilter = (filter: TMediaFilter) => {
  try {
    localStorage.setItem(StorageKeys.LastStatusFilter, filter);
  } catch {
    // storage can be unavailable (private mode); the filter just won't persist
  }
};

export const createInitialState = (): IAppState => ({
  currentFilter: readStoredFilter(),
  mediaDialog: { type: "closed", session: 0 },
});

export const appStateReducer = (
  state: IAppState,
  action: AppStateAction
): IAppState => {
  const session = state.mediaDialog.session + 1;

  switch (action.type) {
    case "UPDATE_FILTER":
      return { ...state, currentFilter: action.payload };
    case "OPEN_CREATE":
      return {
        ...state,
        mediaDialog: { type: "create", session, initialStatus: action.payload },
      };
    case "OPEN_EDIT":
      return {
        ...state,
        mediaDialog: { type: "edit", session, itemId: action.payload },
      };
    case "TOGGLE_CREATE":
      return {
        ...state,
        mediaDialog:
          state.mediaDialog.type === "create"
            ? { type: "closed", session: state.mediaDialog.session }
            : { type: "create", session },
      };
    case "CLOSE_MEDIA_DIALOG":
      return {
        ...state,
        mediaDialog: { type: "closed", session: state.mediaDialog.session },
      };
    default:
      return state;
  }
};
