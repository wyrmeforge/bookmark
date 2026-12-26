import type { ReactNode } from "react";
import { useState } from "react";
import { formatDate } from "@/shared/lib/format-date";
import { cn } from "@/shared/lib/utils";
import { Card, CardContent, CardHeader } from "@/shared/ui/card";
import type { IListItem } from "../model/types";
import { CardBadges } from "./card-badges";
import { MediaMeta } from "./media-meta";
import { MediaPoster } from "./media-poster";

export interface MediaCardMenuSlotProps {
  isHovered: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

interface MediaCardProps {
  itemIdx: number;
  mediaData: IListItem;
  /** The card's action menu; the card keeps its hover state while it is open. */
  renderMenu?: (props: MediaCardMenuSlotProps) => ReactNode;
  showStatus: boolean;
}

const MediaCard = ({
  mediaData,
  itemIdx,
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

  const formattedDate = formatDate(_creationTime);

  return (
    <Card
      className={cn(
        "group relative z-10 h-full min-h-[300px] w-full rounded-none border shadow-sm transition-all md:min-h-[600px] dark:border-neutral-800",
        {
          "dark:border-white": isHovered,
        }
      )}
    >
      <CardHeader className="absolute top-[-2px] z-10 w-full p-0">
        <div className="flex w-full flex-row justify-between pl-2">
          <CardBadges
            isFavorite={isFavorite}
            isHovered={isHovered}
            showStatus={showStatus}
            status={status}
            totalEpisodes={totalEpisodes}
            watchedEpisodes={watchedEpisodes}
          />
          {renderMenu?.({ isHovered, onOpenChange: setIsHovered })}
        </div>
      </CardHeader>
      <CardContent className="relative h-full p-0">
        <MediaPoster alt={name} priority={itemIdx < 3} src={image} />
        <MediaMeta createdDate={formattedDate} rate={rate} title={name} />
      </CardContent>
    </Card>
  );
};

export { MediaCard };
