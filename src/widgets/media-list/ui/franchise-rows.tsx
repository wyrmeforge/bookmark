"use client";

import { ChevronDown, Layers } from "lucide-react";
import type { ReactNode } from "react";
import { memo, useState } from "react";
import type { IListItem } from "@/entities/media";
import { getPartLabel } from "@/entities/media";
import { cn } from "@/shared/lib/utils";
import { pluralParts } from "../model/plural-parts";

interface FranchiseRowsProps {
  /** The entry's place in the list, for the poster's loading priority. */
  itemIdx: number;
  items: IListItem[];
  lead: IListItem;
  renderRow: (
    item: IListItem,
    extraBadge?: ReactNode,
    itemIdx?: number
  ) => ReactNode;
}

/**
 * The titles of one franchise in a list view: the lead row with a toggle
 * after its title; the toggle unfolds the other parts under it, indented.
 */
export const FranchiseRows = memo(function FranchiseRowsInner({
  itemIdx,
  items,
  lead,
  renderRow,
}: FranchiseRowsProps) {
  const [isOpen, setIsOpen] = useState(false);
  const rest = items.filter((item) => item._id !== lead._id);

  return (
    <div>
      {renderRow(
        lead,
        <button
          aria-expanded={isOpen}
          aria-label={`${items.length} ${pluralParts(items.length)} франшизи, ${isOpen ? "згорнути" : "розгорнути"}`}
          className={cn(
            "flex shrink-0 cursor-pointer items-center gap-1 rounded-full border border-gray-600 px-2 py-0.5 text-xs text-white/70 transition-colors hover:border-fuchsia-400/80 hover:text-white",
            { "border-fuchsia-400/80 text-fuchsia-200": isOpen }
          )}
          onClick={() => setIsOpen((open) => !open)}
          type="button"
        >
          <Layers className="h-3.5 w-3.5" />
          <span className="font-semibold tabular-nums">{items.length}</span>
          <span className="hidden md:inline">{pluralParts(items.length)}</span>
          <ChevronDown
            className={cn("h-3.5 w-3.5 transition-transform", {
              "rotate-180": isOpen,
            })}
          />
        </button>,
        itemIdx
      )}

      {isOpen && (
        <div className="ml-4 border-l-2 border-fuchsia-400/60 pl-2 md:ml-6">
          {rest.map((item) =>
            renderRow(
              item,
              getPartLabel(item) ? undefined : (
                <span className="shrink-0 text-xs text-fuchsia-200 tabular-nums">
                  {items.indexOf(item) + 1}/{items.length}
                </span>
              )
            )
          )}
        </div>
      )}
    </div>
  );
});
