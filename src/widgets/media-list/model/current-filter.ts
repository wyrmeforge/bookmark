import { useSyncExternalStore } from "react";
import type { TMediaFilter } from "@/entities/media";
import { LIST_FILTERS } from "@/entities/media";
import { StorageKeys } from "@/shared/config";

const DEFAULT_FILTER: TMediaFilter = "all";

const readStoredFilter = (): TMediaFilter => {
  try {
    const stored = localStorage.getItem(StorageKeys.LastStatusFilter);
    return LIST_FILTERS.find((filter) => filter === stored) ?? DEFAULT_FILTER;
  } catch {
    return DEFAULT_FILTER;
  }
};

let current: TMediaFilter | null = null;
const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

const getSnapshot = () => {
  current ??= readStoredFilter();
  return current;
};

const getServerSnapshot = () => DEFAULT_FILTER;

/** The list tab the user is on; it persists between visits. */
export const useCurrentFilter = () =>
  useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

export const setCurrentFilter = (filter: TMediaFilter) => {
  current = filter;
  try {
    localStorage.setItem(StorageKeys.LastStatusFilter, filter);
  } catch {
    // storage can be unavailable (private mode); the filter just won't persist
  }
  for (const listener of listeners) {
    listener();
  }
};
