import { useSyncExternalStore } from "react";

/**
 * A value kept in localStorage and shared by every component that reads it.
 * `parse` turns whatever is stored into a valid value or returns null.
 */
export const createPersistedStore = <T>(
  storageKey: string,
  fallback: T,
  parse: (stored: unknown) => T | null
) => {
  let current: T | null = null;
  const listeners = new Set<() => void>();

  const read = (): T => {
    try {
      const stored = JSON.parse(localStorage.getItem(storageKey) ?? "null");
      return parse(stored) ?? fallback;
    } catch {
      return fallback;
    }
  };

  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  };

  const getSnapshot = () => {
    current ??= read();
    return current;
  };

  const getServerSnapshot = () => fallback;

  const useValue = () =>
    useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const setValue = (value: T) => {
    current = value;
    try {
      localStorage.setItem(storageKey, JSON.stringify(value));
    } catch {
      // storage can be unavailable (private mode); the value just won't persist
    }
    for (const listener of listeners) {
      listener();
    }
  };

  return { useValue, setValue };
};
