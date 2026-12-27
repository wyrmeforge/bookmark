import type { TMediaSort } from "@/entities/media";
import { DEFAULT_LIST_SORT, LIST_SORT_FIELDS } from "@/entities/media";
import { StorageKeys } from "@/shared/config";
import { createPersistedStore } from "./persisted-store";

const { useValue, setValue } = createPersistedStore<TMediaSort>(
  StorageKeys.ListSort,
  DEFAULT_LIST_SORT,
  (stored) => {
    const value = stored as Partial<TMediaSort> | null;
    const field = LIST_SORT_FIELDS.find((item) => item === value?.field);
    const direction =
      value?.direction === "asc" || value?.direction === "desc"
        ? value.direction
        : undefined;

    return field && direction ? { field, direction } : null;
  }
);

/** The order of the list; it persists between visits and applies to every tab. */
export const useCurrentSort = useValue;
export const setCurrentSort = setValue;
