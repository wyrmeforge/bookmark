"use client";

import type { PropsWithChildren } from "react";
import { cn } from "@/shared/lib/utils";
import { useOptionsPanelOpen, useViewPanelOpen } from "../model/options-panel";

/**
 * The side lines around the tabs and the list. When a side panel opens, its
 * line slides inwards to make room for it: the view panel on the left, the
 * sort and filter panel on the right. The cards keep a fixed width, so they
 * only move when a column no longer fits.
 */
export const MediaListFrame = ({ children }: PropsWithChildren) => {
  const isOptionsOpen = useOptionsPanelOpen();
  const isViewOpen = useViewPanelOpen();

  return (
    <div
      className={cn(
        "relative flex min-h-0 flex-1 flex-col transition-[margin] duration-300 ease-out md:border-x md:border-gray-500",
        { "md:mr-60": isOptionsOpen, "md:ml-60": isViewOpen }
      )}
    >
      {children}
    </div>
  );
};
