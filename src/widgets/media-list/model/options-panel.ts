import { useSyncExternalStore } from "react";

/** Whether one of the columns beside the list is open; not persisted. */
const createPanelState = () => {
  let isOpen = false;
  const listeners = new Set<() => void>();

  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  };

  const useOpen = () =>
    useSyncExternalStore(
      subscribe,
      () => isOpen,
      () => false
    );

  const setOpen = (open: boolean) => {
    isOpen = open;
    for (const listener of listeners) {
      listener();
    }
  };

  return { useOpen, setOpen };
};

const optionsPanel = createPanelState();
const viewPanel = createPanelState();

/** The sort and filter column right of the list. */
export const useOptionsPanelOpen = optionsPanel.useOpen;
export const setOptionsPanelOpen = optionsPanel.setOpen;

/** The view column left of the list. */
export const useViewPanelOpen = viewPanel.useOpen;
export const setViewPanelOpen = viewPanel.setOpen;
