"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/shared/lib/utils";

/** The folded text fades out over its last lines instead of being cut. */
const FADE_MASK = "linear-gradient(to bottom, black 55%, transparent)";

/**
 * The title's description, folded to six lines. «Показати більше» shows
 * only when the text does not fit them at the current width.
 */
export const Description = ({ text }: { text: string }) => {
  const textRef = useRef<HTMLParagraphElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isOverflowing, setIsOverflowing] = useState(false);

  useEffect(() => {
    const paragraph = textRef.current;
    if (!paragraph || isOpen) {
      return;
    }
    const measure = () =>
      setIsOverflowing(paragraph.scrollHeight > paragraph.clientHeight + 1);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(paragraph);
    return () => observer.disconnect();
  }, [isOpen]);

  if (!text) {
    return null;
  }

  const isFolded = !isOpen && isOverflowing;

  return (
    <div className="flex flex-col items-start gap-2">
      <p
        className={cn(
          "text-sm leading-relaxed whitespace-pre-line text-white/85",
          { "line-clamp-6": !isOpen }
        )}
        ref={textRef}
        style={isFolded ? { maskImage: FADE_MASK } : undefined}
      >
        {text}
      </p>
      {(isOverflowing || isOpen) && (
        <button
          aria-expanded={isOpen}
          className="text-muted-foreground cursor-pointer text-sm underline-offset-4 hover:text-white hover:underline"
          onClick={() => setIsOpen((open) => !open)}
          type="button"
        >
          {isOpen ? "Згорнути" : "Показати більше"}
        </button>
      )}
    </div>
  );
};
