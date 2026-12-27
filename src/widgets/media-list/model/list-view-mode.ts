import { StorageKeys } from "@/shared/config";
import { createPersistedStore } from "./persisted-store";

export const LIST_VIEW_MODES = ["grid", "list", "details"] as const;

export type TListViewMode = (typeof LIST_VIEW_MODES)[number];

const { useValue, setValue } = createPersistedStore<TListViewMode>(
  StorageKeys.ListView,
  "grid",
  (stored) => LIST_VIEW_MODES.find((mode) => mode === stored) ?? null
);

/** How the list shows its titles: posters, short rows or detailed rows. */
export const useListViewMode = useValue;
export const setListViewMode = setValue;
