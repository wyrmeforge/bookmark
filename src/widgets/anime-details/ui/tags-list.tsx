"use client";

import { useState } from "react";
import { cn } from "@/shared/lib/utils";
import type { ITag } from "../api/use-anime-details";

/** Tags shown before «Усі теги»; the best-fitting come first. */
const VISIBLE_TAGS = 10;

const toggleClass =
  "text-muted-foreground cursor-pointer text-xs underline-offset-4 hover:text-white hover:underline";

/**
 * AniList's tags with how well each fits. Spoiler tags stay hidden until
 * the user asks for them, and then are marked.
 */
export const TagsList = ({ tags }: { tags: ITag[] }) => {
  const [isAll, setIsAll] = useState(false);
  const [showSpoilers, setShowSpoilers] = useState(false);

  const spoilerCount = tags.filter(({ isSpoiler }) => isSpoiler).length;
  const allowed = showSpoilers
    ? tags
    : tags.filter(({ isSpoiler }) => !isSpoiler);
  const shown = isAll ? allowed : allowed.slice(0, VISIBLE_TAGS);

  if (!tags.length) {
    return null;
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <ul className="flex flex-wrap gap-1.5">
        {shown.map(({ id, isSpoiler, name, rank }) => (
          <li
            className={cn(
              "flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs",
              isSpoiler
                ? "border-rose-500/40 text-rose-200"
                : "border-white/10 text-white/80"
            )}
            key={id}
            title={isSpoiler ? "Спойлер" : undefined}
          >
            {name}
            {rank !== undefined && (
              <span className="text-muted-foreground tabular-nums">
                {rank}%
              </span>
            )}
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-x-4 gap-y-1">
        {allowed.length > VISIBLE_TAGS && (
          <button
            className={toggleClass}
            onClick={() => setIsAll((all) => !all)}
            type="button"
          >
            {isAll ? "Менше тегів" : `Усі теги (${allowed.length})`}
          </button>
        )}
        {spoilerCount > 0 && (
          <button
            aria-pressed={showSpoilers}
            className={toggleClass}
            onClick={() => setShowSpoilers((show) => !show)}
            type="button"
          >
            {showSpoilers
              ? "Сховати спойлери"
              : `Показати спойлери (${spoilerCount})`}
          </button>
        )}
      </div>
    </div>
  );
};
