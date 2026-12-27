"use client";

import { useEffect } from "react";
import { openCreateMedia, useMediaDialog } from "./media-dialog";

export const CREATE_SHORTCUT_LABEL = "N";

const isTypingTarget = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable ||
    ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));

/**
 * N opens the "add title" dialog. Matched by e.code, so it works on any
 * keyboard layout (Т on the Ukrainian one); ignored while typing, with a
 * modifier held, or while any dialog is open.
 */
export const useCreateShortcut = () => {
  const { type } = useMediaDialog();

  useEffect(() => {
    if (type !== "closed") {
      return;
    }

    const down = (e: KeyboardEvent) => {
      if (
        e.code !== "KeyN" ||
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
      openCreateMedia();
    };

    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, [type]);
};
