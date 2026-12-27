"use client";

import { ChevronsDownUp, Layers } from "lucide-react";
import Image from "next/image";
import type { MouseEvent, ReactNode } from "react";
import { memo, useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { IListItem } from "@/entities/media";
import {
  CARD_TAB_CLASS,
  getPartLabel,
  MEDIA_FORMAT_LABELS,
} from "@/entities/media";
import { cn } from "@/shared/lib/utils";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/shared/ui/tooltip";
import { pluralParts } from "../model/plural-parts";

/** The posters peeking from behind the folded card, nearest first. */
const LAYERS = [
  "translate-x-1.5 -translate-y-1.5 group-hover/franchise:translate-x-2.5 group-hover/franchise:-translate-y-2.5 group-hover/franchise:rotate-1",
  "translate-x-3 -translate-y-3 group-hover/franchise:translate-x-4 group-hover/franchise:-translate-y-4 group-hover/franchise:rotate-2",
] as const;

/** The gap between the cards laid out side by side, as in the list's grid. */
const SPREAD_GAP = 16;

/** The least room kept between the spread cards and the window's edges. */
const EDGE = 16;

const describe = (item: IListItem) =>
  [
    getPartLabel(item) ?? (item.format && MEDIA_FORMAT_LABELS[item.format]),
    item.seasonYear,
  ]
    .filter(Boolean)
    .join(" · ");

const FranchiseTooltip = ({ items }: { items: IListItem[] }) => (
  <div className="flex w-64 flex-col gap-2">
    {items.map((item) => (
      <div className="flex items-center gap-2" key={item._id}>
        <Image
          alt=""
          className="h-10 w-7 shrink-0 rounded-sm object-cover"
          height={40}
          sizes="28px"
          src={item.image}
          width={28}
        />
        <div className="flex min-w-0 flex-col text-xs">
          <span className="line-clamp-2 text-white">{item.name}</span>
          <span className="text-muted-foreground">{describe(item)}</span>
        </div>
      </div>
    ))}
    <span className="text-muted-foreground border-t border-gray-700 pt-2 text-xs">
      Натисни, щоб розкласти поруч
    </span>
  </div>
);

/** A click on the card itself, not on its tabs, menu or an open window. */
const isCardClick = (event: MouseEvent<HTMLElement>) => {
  const target = event.target as HTMLElement;
  return (
    event.currentTarget.contains(target) &&
    !target.closest("button, a, [role='menuitem']")
  );
};

interface SpreadProps {
  /** Where the folded card stands on the page. */
  anchor: DOMRect;
  items: IListItem[];
  lead: IListItem;
  onClose: () => void;
  renderCard: FranchiseEntryProps["renderCard"];
}

/**
 * Every title of the franchise in a row over the list, the size of the
 * folded card: the folded one stays where it was, the earlier ones slide out
 * to its left, the later ones to its right. The row moves in to fit the
 * window and scrolls when even that is too narrow.
 */
const FranchiseSpread = ({
  anchor,
  items,
  lead,
  onClose,
  renderCard,
}: SpreadProps) => {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [isSpread, setIsSpread] = useState(false);

  const leadIdx = Math.max(items.indexOf(lead), 0);
  const step = anchor.width + SPREAD_GAP;
  const rowWidth = items.length * step - SPREAD_GAP;
  const viewport = document.documentElement.clientWidth;
  const width = Math.min(rowWidth, viewport - EDGE * 2);
  const wantedLeft = anchor.left - leadIdx * step;
  const left = Math.min(Math.max(wantedLeft, EDGE), viewport - EDGE - width);

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (scroller) {
      // keep the folded card where it was, as far as the row can scroll
      scroller.scrollLeft = leadIdx * step - (anchor.left - left);
    }
    const frame = requestAnimationFrame(() => setIsSpread(true));

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onClose);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onClose);
    };
  }, [anchor.left, left, leadIdx, step, onClose]);

  return createPortal(
    <>
      <div
        aria-hidden
        className={cn(
          "fixed inset-0 z-40 bg-black/50 transition-opacity duration-300",
          isSpread ? "opacity-100" : "opacity-0"
        )}
        onClick={onClose}
      />
      <section
        aria-label={`Франшиза: ${items.length} ${pluralParts(items.length)}`}
        className={cn(
          "absolute z-40 outline-2 outline-offset-8 outline-fuchsia-400/80 transition-[outline-color] duration-300",
          !isSpread && "outline-transparent"
        )}
        style={{
          left: left + window.scrollX,
          top: anchor.top + window.scrollY,
          width,
          height: anchor.height,
        }}
      >
        <button
          className="bg-background absolute top-[-9px] left-4 z-10 flex -translate-y-1/2 cursor-pointer items-center gap-1.5 px-2 text-xs font-medium text-fuchsia-300 transition-colors hover:text-white"
          onClick={onClose}
          type="button"
        >
          <Layers className="h-3.5 w-3.5" />
          {items.length} {pluralParts(items.length)}
          <span className="text-white/40">·</span>
          <ChevronsDownUp className="h-3.5 w-3.5" />
          Згорнути
        </button>
        <div
          className="h-full overflow-x-auto overflow-y-hidden"
          ref={scrollerRef}
        >
          <div className="relative h-full" style={{ width: rowWidth }}>
            {items.map((item, idx) => (
              <div
                className="absolute top-0 h-full transition-[transform,opacity] duration-300 ease-out"
                key={item._id}
                style={{
                  left: idx * step,
                  width: anchor.width,
                  zIndex: items.length - Math.abs(idx - leadIdx),
                  opacity: isSpread || idx === leadIdx ? 1 : 0,
                  transform: isSpread
                    ? "none"
                    : `translateX(${(leadIdx - idx) * step}px)`,
                }}
              >
                {renderCard(
                  item,
                  <span
                    className={cn(CARD_TAB_CLASS, "text-xs text-fuchsia-200")}
                  >
                    {getPartLabel(item) ?? `${idx + 1}/${items.length}`}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    </>,
    document.body
  );
};

interface FranchiseEntryProps {
  /** The entry's place in the list, for the poster's loading priority. */
  itemIdx: number;
  items: IListItem[];
  lead: IListItem;
  renderCard: (
    item: IListItem,
    extraBadge?: ReactNode,
    itemIdx?: number,
    isFolded?: boolean
  ) => ReactNode;
}

/**
 * The titles of one franchise as one card: the lead card with the other
 * posters stacked behind it, fanning out on hover. A click on the card or its
 * tab lays every title out beside it, over the list.
 */
export const FranchiseEntry = memo(function FranchiseEntryInner({
  itemIdx,
  items,
  lead,
  renderCard,
}: FranchiseEntryProps) {
  const stackRef = useRef<HTMLDivElement>(null);
  /** Where the stack stood when it was spread; null while folded. */
  const [anchor, setAnchor] = useState<DOMRect | null>(null);
  const [isTipOpen, setIsTipOpen] = useState(false);

  const spread = () => {
    const rect = stackRef.current?.getBoundingClientRect();
    if (rect) {
      setIsTipOpen(false);
      setAnchor(rect);
    }
  };
  const fold = useCallback(() => setAnchor(null), []);

  const behind = items.filter((item) => item._id !== lead._id).slice(0, 2);
  const title = `${items.length} ${pluralParts(items.length)}`;

  return (
    <>
      {/* biome-ignore lint/a11y/noNoninteractiveElementInteractions: a pointer shortcut; the tab below is the keyboard way to open it */}
      {/* biome-ignore lint/a11y/noStaticElementInteractions: a pointer shortcut; the tab below is the keyboard way to open it */}
      {/* biome-ignore lint/a11y/useKeyWithClickEvents: a pointer shortcut; the tab below is the keyboard way to open it */}
      <div
        className="group/franchise relative isolate h-full cursor-pointer"
        onClick={(event) => {
          if (isCardClick(event)) {
            spread();
          }
        }}
        ref={stackRef}
      >
        {behind.map((item, idx) => (
          <div
            aria-hidden
            className={cn(
              "absolute inset-0 origin-bottom-left overflow-hidden border border-neutral-800 bg-neutral-900 transition-transform duration-300 ease-out",
              LAYERS[idx]
            )}
            key={item._id}
            style={{ zIndex: LAYERS.length - idx }}
          >
            <Image
              alt=""
              className="object-cover brightness-[0.35]"
              fill
              sizes="300px"
              src={item.image}
            />
          </div>
        ))}
        {renderCard(
          lead,
          <Tooltip
            delayDuration={300}
            onOpenChange={setIsTipOpen}
            open={isTipOpen && !anchor}
          >
            <TooltipTrigger asChild>
              <button
                aria-expanded={!!anchor}
                aria-label={`${title} франшизи, розкласти поруч`}
                className={cn(CARD_TAB_CLASS, "cursor-pointer text-xs")}
                onClick={spread}
                type="button"
              >
                <Layers className="h-4 w-4 shrink-0" />
                <span className="font-semibold tabular-nums">
                  {items.length}
                </span>
                <span className="hidden text-white/60 md:inline">
                  {pluralParts(items.length)}
                </span>
              </button>
            </TooltipTrigger>
            <TooltipContent
              className="bg-background border-gray-500 p-2"
              side="bottom"
            >
              <FranchiseTooltip items={items} />
            </TooltipContent>
          </Tooltip>,
          itemIdx,
          true
        )}
      </div>

      {anchor && (
        <FranchiseSpread
          anchor={anchor}
          items={items}
          lead={lead}
          onClose={fold}
          renderCard={renderCard}
        />
      )}
    </>
  );
});
