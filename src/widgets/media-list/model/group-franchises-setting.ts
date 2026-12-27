import { StorageKeys } from "@/shared/config";
import { createPersistedStore } from "./persisted-store";

const { useValue, setValue } = createPersistedStore<boolean>(
  StorageKeys.GroupFranchises,
  true,
  (stored) => (typeof stored === "boolean" ? stored : null)
);

/** Whether the list folds the titles of one franchise into one card. */
export const useGroupFranchises = useValue;
export const setGroupFranchises = setValue;
