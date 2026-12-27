import { Heart } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/shared/lib/utils";
import { MEDIA_STATUS_FILTERS } from "../config/statuses";
import type { IListItem } from "../model/types";

export type CardBadgesProps = Pick<IListItem, "isFavorite" | "status"> & {
  /** Show the status badge (the "all" tab; elsewhere the tab is the status). */
  showStatus: boolean;
  totalEpisodes?: number;
  watchedEpisodes?: number;
};

/** The look of a glass tab that hangs from the top edge of the poster. */
export const CARD_TAB_CLASS =
  "relative flex h-8 items-center gap-1 overflow-hidden rounded-b-lg border border-t-0 border-white/10 bg-black/70 px-2 text-white shadow-md transition-colors group-hover:bg-black/80 md:h-9";

/** A glass tab that hangs from the top edge of the poster. */
const Tab = ({
  children,
  className,
  title,
}: {
  children: ReactNode;
  className?: string;
  title?: string;
}) => (
  <div className={cn(CARD_TAB_CLASS, className)} title={title}>
    {children}
  </div>
);

const CardBadges = ({
  totalEpisodes,
  watchedEpisodes = 0,
  isFavorite,
  status,
  showStatus,
}: CardBadgesProps) => {
  const statusConfig = MEDIA_STATUS_FILTERS.find(({ key }) => key === status);
  const StatusIcon = statusConfig?.icon;
  const accent = statusConfig?.color.onImage;

  /** Episodes show only part-way through: not at none, not at all. */
  const isInProgress =
    !!totalEpisodes && watchedEpisodes > 0 && watchedEpisodes < totalEpisodes;
  const progress = totalEpisodes ? (watchedEpisodes / totalEpisodes) * 100 : 0;

  return (
    <div className="flex items-start gap-1.5">
      {showStatus && StatusIcon && statusConfig && (
        <Tab>
          <span className={cn("absolute inset-x-0 top-0 h-0.5", accent?.bar)} />
          <StatusIcon className={cn("h-4 w-4 shrink-0", accent?.text)} />
          <span className="hidden text-xs font-medium md:inline">
            {statusConfig.label}
          </span>
        </Tab>
      )}

      {isInProgress && (
        <Tab
          className="text-xs tabular-nums"
          title={`Переглянуто ${watchedEpisodes} з ${totalEpisodes} серій`}
        >
          <span>
            <span className="font-semibold">{watchedEpisodes}</span>
            <span className="text-white/60">/{totalEpisodes}</span>
          </span>
          <span className="text-white/60">сер.</span>
          <span className="absolute inset-x-0 bottom-0 h-0.5 bg-white/15" />
          <span
            className={cn(
              "absolute bottom-0 left-0 h-0.5 transition-all duration-500",
              accent?.bar ?? "bg-white"
            )}
            style={{ width: `${progress}%` }}
          />
        </Tab>
      )}

      {isFavorite && (
        <Tab className="px-1.5 shadow-red-500/30">
          <Heart className="h-4 w-4 fill-red-500 stroke-red-500 drop-shadow-[0_0_6px_rgba(239,68,68,0.7)]" />
        </Tab>
      )}
    </div>
  );
};

export { CardBadges };
