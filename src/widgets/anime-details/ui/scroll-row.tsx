"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Section } from "@/shared/ui/section";

/** A pixel of slack, so rounding does not leave an arrow lit at the end. */
const EDGE_SLACK = 1;

/** How much of the visible row one arrow press moves. */
const PAGE_SHARE = 0.85;

const arrowClass =
  "flex size-8 cursor-pointer items-center justify-center rounded-full border border-white/15 transition-colors hover:border-white disabled:pointer-events-none disabled:opacity-30";

interface ScrollRowProps {
  children: ReactNode;
  title: string;
}

/**
 * A section whose items run in one row that scrolls sideways; on wider
 * screens arrows beside the title move it a page at a time.
 */
export const ScrollRow = ({ children, title }: ScrollRowProps) => {
  const listRef = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ atStart: true, atEnd: true });

  const measure = useCallback(() => {
    const list = listRef.current;
    if (!list) {
      return;
    }
    const { clientWidth, scrollLeft, scrollWidth } = list;
    setEdges({
      atStart: scrollLeft <= EDGE_SLACK,
      atEnd: scrollLeft + clientWidth >= scrollWidth - EDGE_SLACK,
    });
  }, []);

  useEffect(() => {
    const list = listRef.current;
    if (!list) {
      return;
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    return () => observer.disconnect();
  }, [measure]);

  const scroll = (direction: 1 | -1) => {
    const list = listRef.current;
    list?.scrollBy({
      left: direction * list.clientWidth * PAGE_SHARE,
      behavior: "smooth",
    });
  };

  const canScroll = !(edges.atStart && edges.atEnd);

  return (
    <Section
      action={
        canScroll && (
          <div className="hidden gap-1.5 md:flex">
            <button
              aria-label="Гортати назад"
              className={arrowClass}
              disabled={edges.atStart}
              onClick={() => scroll(-1)}
              type="button"
            >
              <ChevronLeft className="size-4" />
            </button>
            <button
              aria-label="Гортати вперед"
              className={arrowClass}
              disabled={edges.atEnd}
              onClick={() => scroll(1)}
              type="button"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
        )
      }
      title={title}
    >
      <ul
        className="scrollbar-fancy -mx-1 flex snap-x gap-4 overflow-x-auto px-1 pb-2"
        onScroll={measure}
        ref={listRef}
      >
        {children}
      </ul>
    </Section>
  );
};
