"use client";

import { useEffect } from "react";
import { cn } from "@/shared/lib/utils";
import { useListViewMode } from "../model/list-view-mode";
import { setViewPanelOpen, useViewPanelOpen } from "../model/options-panel";
import { ListViewForm, VIEW_MODES } from "./list-view-form";

/**
 * The mirror of the options panel: the button sits where the line under the
 * tabs meets the left line; the panel with the view settings slides in left
 * of the left line, which moves right to make room for it. The button shows
 * the icon of the current view.
 */
const ListViewPanel = () => {
  const isOpen = useViewPanelOpen();
  const viewMode = useListViewMode();
  const Icon = (VIEW_MODES.find(({ key }) => key === viewMode) ?? VIEW_MODES[0])
    .icon;

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setViewPanelOpen(false);
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  return (
    <div className="hidden md:contents">
      <button
        aria-controls="media-list-view"
        aria-expanded={isOpen}
        aria-label="Вигляд списку"
        className={cn(
          "bg-background text-muted-foreground absolute bottom-0 left-0 z-30 flex size-8 -translate-x-1/2 translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-gray-500 transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none",
          { "border-white text-white": isOpen }
        )}
        onClick={() => setViewPanelOpen(!isOpen)}
        type="button"
      >
        <Icon size={14} />
      </button>

      <div
        className={cn(
          "absolute top-full right-[calc(100%+1px)] w-[calc(15rem+5rem-1px)] overflow-hidden",
          { "pointer-events-none": !isOpen }
        )}
      >
        <div
          aria-hidden={!isOpen}
          className={cn(
            "flex max-h-[calc(100dvh-10rem)] flex-col gap-6 overflow-y-auto p-4 pt-6 transition-transform duration-300 ease-out",
            isOpen ? "translate-x-0" : "-translate-x-full"
          )}
          id="media-list-view"
          inert={!isOpen}
        >
          <ListViewForm />
        </div>
      </div>
    </div>
  );
};

export { ListViewPanel };
