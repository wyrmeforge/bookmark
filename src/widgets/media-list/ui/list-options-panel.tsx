"use client";

import { SlidersHorizontal } from "lucide-react";
import { useEffect } from "react";
import { DEFAULT_LIST_SORT } from "@/entities/media";
import { cn } from "@/shared/lib/utils";
import { useCurrentSort } from "../model/current-sort";
import { countActiveFilters, useListFilters } from "../model/list-filters";
import {
  setOptionsPanelOpen,
  useOptionsPanelOpen,
} from "../model/options-panel";
import { ListFiltersForm } from "./list-filters-form";
import { ListSortForm } from "./list-sort-form";

/**
 * The button sits where the line under the tabs meets the right line;
 * the panel with sorting and filters slides in right of the right line,
 * which moves left to make room for it.
 */
const ListOptionsPanel = () => {
  const sort = useCurrentSort();
  const filters = useListFilters();
  const isOpen = useOptionsPanelOpen();

  const activeCount =
    countActiveFilters(filters) +
    (sort.field === DEFAULT_LIST_SORT.field &&
    sort.direction === DEFAULT_LIST_SORT.direction
      ? 0
      : 1);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOptionsPanelOpen(false);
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
        aria-controls="media-list-options"
        aria-expanded={isOpen}
        aria-label="Сортування і фільтри"
        className={cn(
          "bg-background text-muted-foreground absolute right-0 bottom-0 z-30 flex size-8 translate-x-1/2 translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-gray-500 transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none",
          { "border-white text-white": isOpen }
        )}
        onClick={() => setOptionsPanelOpen(!isOpen)}
        type="button"
      >
        <SlidersHorizontal size={14} />
        {activeCount > 0 && (
          <span className="absolute -top-1.5 -right-1.5 flex size-4 items-center justify-center rounded-full bg-white text-[10px] font-medium text-black">
            {activeCount}
          </span>
        )}
      </button>

      <div
        className={cn(
          "absolute top-full left-[calc(100%+1px)] w-[calc(15rem+5rem-1px)] overflow-hidden",
          {
            "pointer-events-none": !isOpen,
          }
        )}
      >
        <div
          aria-hidden={!isOpen}
          className={cn(
            "flex max-h-[calc(100dvh-10rem)] flex-col gap-6 overflow-y-auto p-4 pt-6 transition-transform duration-300 ease-out",
            isOpen ? "translate-x-0" : "translate-x-full"
          )}
          id="media-list-options"
          inert={!isOpen}
        >
          <ListSortForm />
          <ListFiltersForm />
        </div>
      </div>
    </div>
  );
};

export { ListOptionsPanel };
