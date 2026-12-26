"use client";

import { useEffect } from "react";
import { toggleCreateMedia } from "./media-dialog";

/** Ctrl/Cmd+D opens or closes the "add title" dialog. */
export const useCreateShortcut = () => {
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "d") {
        e.preventDefault();
        toggleCreateMedia();
      }
    };

    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);
};
