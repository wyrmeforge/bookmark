"use client";

import { ArrowUpIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/shared/lib/utils";

/** The nearest box above the element that scrolls on its own. */
const findScrollParent = (element: HTMLElement) => {
  let parent = element.parentElement;
  while (parent) {
    const { overflowY } = getComputedStyle(parent);
    if (overflowY === "auto" || overflowY === "scroll") {
      return parent;
    }
    parent = parent.parentElement;
  }
  return null;
};

/**
 * A button that scrolls the box it stands in back to the top. It shows once
 * that box has scrolled past one screen. Put it inside the scrolling box.
 */
export const ScrollToTop = () => {
  const anchorRef = useRef<HTMLSpanElement>(null);
  const [scrollBox, setScrollBox] = useState<HTMLElement | null>(null);
  const [isShown, setIsShown] = useState(false);

  useEffect(() => {
    if (anchorRef.current) {
      setScrollBox(findScrollParent(anchorRef.current));
    }
  }, []);

  useEffect(() => {
    if (!scrollBox) {
      return;
    }
    const onScroll = () =>
      setIsShown(scrollBox.scrollTop > scrollBox.clientHeight);
    onScroll();
    scrollBox.addEventListener("scroll", onScroll, { passive: true });
    return () => scrollBox.removeEventListener("scroll", onScroll);
  }, [scrollBox]);

  const scrollUp = () => {
    const isReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    scrollBox?.scrollTo({ top: 0, behavior: isReduced ? "auto" : "smooth" });
  };

  return (
    <>
      <span aria-hidden className="hidden" ref={anchorRef} />
      <button
        aria-label="Нагору"
        className={cn(
          "fixed right-4 bottom-6 z-40 flex size-10 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-black/30 text-white shadow-xl backdrop-blur-md transition-[opacity,translate] duration-300 hover:bg-black/50 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none md:right-6",
          isShown
            ? "translate-y-0 opacity-100"
            : "pointer-events-none translate-y-4 opacity-0"
        )}
        inert={!isShown}
        onClick={scrollUp}
        title="Нагору"
        type="button"
      >
        <ArrowUpIcon size={18} />
      </button>
    </>
  );
};
