"use client";

import { useEffect } from "react";
import type { TMediaFilter } from "@/entities/media";

const isTypingTarget = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable ||
    ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));

/**
 * Digits 1–9 open the tab in that place. Matched by e.code, so any layout
 * works; ignored while typing, with a modifier held, or in a dialog.
 */
export const useFilterShortcuts = (
  keys: TMediaFilter[],
  onSelect: (key: TMediaFilter) => void
) => {
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      // "Digit1"…"Digit9": the place of the tab, counted from 1.
      const place = e.code.startsWith("Digit") ? Number(e.code.slice(5)) : 0;
      const key = place > 0 ? keys[place - 1] : undefined;

      if (
        !key ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        e.shiftKey ||
        e.repeat ||
        isTypingTarget(e.target) ||
        document.querySelector("[role='dialog']")
      ) {
        return;
      }
      e.preventDefault();
      onSelect(key);
    };

    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, [keys, onSelect]);
};
