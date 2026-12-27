"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { TMediaFilter } from "@/entities/media";
import { useMobile } from "@/shared/lib/hooks";
import { cn } from "@/shared/lib/utils";
import type { CarouselApi } from "@/shared/ui/carousel";
import { Carousel, CarouselContent, CarouselItem } from "@/shared/ui/carousel";
import { ToggleGroup, ToggleGroupItem } from "@/shared/ui/toggle-group";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/shared/ui/tooltip";
import type { FilterMenuItem } from "../model/types";
import { useCountChange } from "../model/use-count-change";
import { useFilterShortcuts } from "../model/use-filter-shortcuts";
import { useFilters } from "../model/use-filters";
import { CountPop, TabCount } from "./tab-count";
import { TabPreview } from "./tab-preview";

/**
 * The indicator is drawn this wide and scaled to the tab, so sliding it only
 * moves a layer on the GPU and never lays the page out again.
 */
const INDICATOR_BASE_WIDTH = 100;

interface IndicatorBox {
  left: number;
  width: number;
}

/**
 * One line under the open tab, in its status colour; it slides to the next
 * tab instead of jumping. Measured from the tab, so counts that change the
 * tab's width move it too.
 */
const useIndicator = (currentFilter: TMediaFilter, isMobile: boolean) => {
  const groupRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<IndicatorBox | null>(null);
  const [canSlide, setCanSlide] = useState(false);

  useLayoutEffect(() => {
    const group = groupRef.current;
    if (!group || isMobile) {
      return;
    }

    const measure = () => {
      const tab = group.querySelector<HTMLElement>(
        `[data-filter="${currentFilter}"]`
      );
      if (tab) {
        setBox({ left: tab.offsetLeft, width: tab.offsetWidth });
      }
    };

    measure();
    const observer = new ResizeObserver(measure);
    for (const tab of group.querySelectorAll("[data-filter]")) {
      observer.observe(tab);
    }
    return () => observer.disconnect();
  }, [currentFilter, isMobile]);

  // The first position is set without sliding in from the left edge.
  useEffect(() => {
    if (!box || canSlide) {
      return;
    }
    const frame = requestAnimationFrame(() => setCanSlide(true));
    return () => cancelAnimationFrame(frame);
  }, [box, canSlide]);

  return { groupRef, box, canSlide };
};

interface DesktopTabProps {
  isActive: boolean;
  isCountLoaded: boolean;
  item: FilterMenuItem;
  shortcut: number;
}

const DesktopTab = ({
  item: { key, title, value, icon, color, previews },
  isActive,
  isCountLoaded,
  shortcut,
}: DesktopTabProps) => {
  const { delta, tick } = useCountChange(value, isCountLoaded);
  const isEmpty = value === 0 && !isActive;

  return (
    <Tooltip delayDuration={500}>
      <TooltipTrigger asChild>
        <ToggleGroupItem
          aria-keyshortcuts={String(shortcut)}
          aria-label={title}
          className={cn(
            "group text-muted-foreground relative inline-flex shrink-0 items-center justify-center rounded-none px-4 py-2 whitespace-nowrap transition-[color,background-color,opacity] hover:text-white data-[state=on]:bg-transparent data-[state=on]:text-white",
            { "opacity-50 hover:opacity-100": isEmpty }
          )}
          data-filter={key}
          value={key}
        >
          <span
            className={cn(
              "inline-flex transition-opacity",
              color.icon,
              isActive
                ? "opacity-100"
                : "opacity-50 grayscale group-hover:opacity-100 group-hover:grayscale-0",
              tick > 0 && delta > 0 && "animate-tab-bump"
            )}
            key={`icon-${tick}`}
          >
            {icon}
          </span>
          <span className="ml-2">{title}</span>
          <TabCount
            className={cn("text-muted-foreground ml-2 transition-colors", {
              "text-white": isActive,
            })}
            delta={delta}
            tick={tick}
            value={value}
          />
          <CountPop
            accentClass={color.onImage.text}
            delta={delta}
            tick={tick}
          />
        </ToggleGroupItem>
      </TooltipTrigger>
      <TooltipContent
        className="bg-background border-gray-500 p-2"
        side="bottom"
      >
        <TabPreview count={value} previews={previews} shortcut={shortcut} />
      </TooltipContent>
    </Tooltip>
  );
};

interface MobileTabProps {
  isActive: boolean;
  isCountLoaded: boolean;
  item: FilterMenuItem;
}

const MobileTab = ({
  item: { key, title, value, color },
  isActive,
  isCountLoaded,
}: MobileTabProps) => {
  const { delta, tick } = useCountChange(value, isCountLoaded);

  return (
    <ToggleGroupItem
      aria-label={title}
      className={cn(
        "text-muted-foreground relative inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-none px-0 py-2 whitespace-nowrap transition-colors select-none data-[state=on]:bg-transparent data-[state=on]:text-white md:px-4",
        { "opacity-50": value === 0 && !isActive }
      )}
      value={key}
    >
      {title}
      <TabCount
        className={cn("text-xs", isActive ? color.onImage.text : "opacity-70")}
        delta={delta}
        tick={tick}
        value={value}
      />
      <CountPop accentClass={color.onImage.text} delta={delta} tick={tick} />
      <span
        className={cn(
          "absolute bottom-0 left-1/4 h-0.5 w-1/2 rounded-full shadow-[0_0_8px_1px] transition-opacity duration-300",
          color.tabIndicator,
          isActive ? "opacity-100" : "opacity-0"
        )}
      />
    </ToggleGroupItem>
  );
};

const FiltersToggleGroup = () => {
  const { menu, currentFilter, updateFilter, isCountLoaded } = useFilters();
  const { isMobile } = useMobile();
  const { groupRef, box, canSlide } = useIndicator(currentFilter, isMobile);

  const [carouselApi, setCarouselApi] = useState<CarouselApi | null>(null);

  const keys = useMemo(() => menu.map(({ key }) => key), [menu]);
  useFilterShortcuts(keys, updateFilter);

  const activeItem = menu.find(({ key }) => key === currentFilter);

  const onSelect = (idx: number) => {
    carouselApi?.scrollTo(idx);
  };

  // Radix ToggleGroup passes "" when the active item is clicked again
  const handleChange = (value: TMediaFilter | "") => {
    if (!value) {
      return;
    }

    updateFilter(value);
  };

  if (!isMobile) {
    return (
      <ToggleGroup
        className="relative w-full justify-start gap-0"
        onValueChange={handleChange}
        ref={groupRef}
        type="single"
        value={currentFilter}
      >
        {menu.map((item, idx) => (
          <DesktopTab
            isActive={currentFilter === item.key}
            isCountLoaded={isCountLoaded}
            item={item}
            key={item.key}
            shortcut={idx + 1}
          />
        ))}
        {box && activeItem && (
          <span
            aria-hidden
            className={cn(
              "pointer-events-none absolute bottom-0 left-0 z-10 h-0.5 origin-left shadow-[0_0_10px_1px] will-change-transform",
              activeItem.color.tabIndicator,
              canSlide &&
                "transition-[transform,background-color,box-shadow] duration-200 ease-out"
            )}
            style={{
              width: INDICATOR_BASE_WIDTH,
              transform: `translateX(${box.left}px) scaleX(${box.width / INDICATOR_BASE_WIDTH})`,
            }}
          />
        )}
      </ToggleGroup>
    );
  }

  return (
    <div className="bg-background fixed inset-0 z-40 h-16 p-1 shadow-2xl">
      <Carousel
        className="relative w-full p-2"
        opts={{
          align: "end",
          loop: false,
          dragFree: true,
        }}
        setApi={setCarouselApi}
      >
        <ToggleGroup
          className="z-0 w-full justify-start gap-0"
          onValueChange={handleChange}
          type="single"
          value={currentFilter}
        >
          <CarouselContent className="flex-nowrap">
            {menu.map((item, idx) => (
              <CarouselItem
                className="basis-auto pl-3"
                key={item.key}
                onClick={() => onSelect(idx)}
              >
                <MobileTab
                  isActive={currentFilter === item.key}
                  isCountLoaded={isCountLoaded}
                  item={item}
                />
              </CarouselItem>
            ))}
          </CarouselContent>
        </ToggleGroup>
      </Carousel>
    </div>
  );
};

export { FiltersToggleGroup };
