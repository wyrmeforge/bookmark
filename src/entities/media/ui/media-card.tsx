import Link from "next/link";
import type { ReactNode } from "react";
import { useState } from "react";
import { cn } from "@/shared/lib/utils";
import { Card, CardContent, CardHeader } from "@/shared/ui/card";
import { EAGER_POSTERS } from "../config/eager-posters";
import { getAnimeHref } from "../model/anime-href";
import { getPartLabel } from "../model/part-label";
import type { IListItem } from "../model/types";
import { CardBadges } from "./card-badges";
import { MediaMeta } from "./media-meta";
import { MediaPoster } from "./media-poster";

export interface MediaCardMenuSlotProps {
  isHovered: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

interface MediaCardProps {
  /** One more tab after the card's badges. */
  extraBadge?: ReactNode;
  itemIdx: number;
  /**
   * What opens the title's page: the whole card, or only its title when a
   * click on the card does something else (a folded franchise spreads).
   */
  linkArea?: "card" | "title";
  mediaData: IListItem;
  /** The card's action menu; the card keeps its hover state while it is open. */
  renderMenu?: (props: MediaCardMenuSlotProps) => ReactNode;
  showStatus: boolean;
}

const MediaCard = ({
  extraBadge,
  mediaData,
  itemIdx,
  linkArea = "card",
  renderMenu,
  showStatus,
}: MediaCardProps) => {
  const [isHovered, setIsHovered] = useState(false);

  const {
    image,
    name,
    _creationTime,
    isFavorite,
    rate,
    totalEpisodes,
    watchedEpisodes,
    status,
  } = mediaData;
  const href = getAnimeHref(mediaData);

  return (
    <Card
      className={cn(
        // content-visibility: off-screen cards skip layout and paint, which the
        // side panels' sliding margin would otherwise redo for every card.
        "group relative z-10 h-full min-h-[300px] w-full overflow-hidden rounded-none border shadow-sm transition-colors [contain-intrinsic-size:auto_300px] [content-visibility:auto] md:min-h-[600px] md:[contain-intrinsic-size:auto_600px] dark:border-neutral-800",
        {
          "dark:border-white": isHovered,
        }
      )}
    >
      {/* above the card's link; only its tabs and menu take clicks */}
      <CardHeader className="pointer-events-none absolute top-0 z-30 w-full p-0">
        <div className="flex w-full flex-row justify-between pl-2 *:pointer-events-auto">
          <div className="flex items-start gap-1.5">
            <CardBadges
              isFavorite={isFavorite}
              showStatus={showStatus}
              status={status}
              totalEpisodes={totalEpisodes}
              watchedEpisodes={watchedEpisodes}
            />
            {extraBadge}
          </div>
          {renderMenu?.({ isHovered, onOpenChange: setIsHovered })}
        </div>
      </CardHeader>
      <CardContent className="relative h-full p-0">
        <MediaPoster alt={name} isEager={itemIdx < EAGER_POSTERS} src={image} />
        <MediaMeta
          createdAt={_creationTime}
          partLabel={getPartLabel(mediaData)}
          rate={rate}
          title={name}
          titleHref={linkArea === "title" ? href : undefined}
        />
        {href && linkArea === "card" && (
          <Link
            aria-label={name}
            className="absolute inset-0 z-20 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white"
            href={href}
          />
        )}
      </CardContent>
    </Card>
  );
};

export { MediaCard };
