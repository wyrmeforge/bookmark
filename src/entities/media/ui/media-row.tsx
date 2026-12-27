import { CalendarPlusIcon, Heart, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { useState } from "react";
import { formatDate, formatRelativeDate } from "@/shared/lib/format-date";
import { cn } from "@/shared/lib/utils";
import {
  getCountryLabel,
  getGenreLabel,
  MEDIA_FORMAT_LABELS,
} from "../config/anilist-labels";
import { EAGER_POSTERS } from "../config/eager-posters";
import { MEDIA_STATUS_FILTERS } from "../config/statuses";
import { getAnimeHref } from "../model/anime-href";
import { getPartLabel } from "../model/part-label";
import type { IListItem } from "../model/types";
import type { MediaCardMenuSlotProps } from "./media-card";
import { RateRing } from "./media-meta";

const GENRES_SHOWN = 5;

interface MediaRowProps {
  /** One more element after the title, such as the franchise toggle. */
  extraBadge?: ReactNode;
  itemIdx: number;
  mediaData: IListItem;
  /** The row's action menu; the row stays highlighted while it is open. */
  renderMenu?: (props: MediaCardMenuSlotProps) => ReactNode;
  showStatus: boolean;
  /** "list" is one short line a title; "details" adds AniList data and notes. */
  variant: "list" | "details";
}

const StatusCell = ({ status }: Pick<IListItem, "status">) => {
  const config = MEDIA_STATUS_FILTERS.find(({ key }) => key === status);
  if (!config) {
    return null;
  }
  const Icon = config.icon;

  return (
    <span className="hidden w-32 shrink-0 items-center gap-1.5 text-xs md:flex">
      <Icon className={cn("h-4 w-4 shrink-0", config.color.icon)} />
      <span className="truncate text-white/80">{config.label}</span>
    </span>
  );
};

const EpisodesCell = ({
  status,
  totalEpisodes,
  watchedEpisodes = 0,
  isWide,
}: Pick<IListItem, "status" | "totalEpisodes" | "watchedEpisodes"> & {
  isWide: boolean;
}) => {
  const accent = MEDIA_STATUS_FILTERS.find(({ key }) => key === status)?.color
    .onImage.bar;
  const progress = totalEpisodes ? (watchedEpisodes / totalEpisodes) * 100 : 0;

  return (
    <span
      className={cn(
        "flex shrink-0 flex-col gap-1 text-xs tabular-nums",
        isWide ? "w-20 md:w-32" : "w-16 md:w-20"
      )}
      title={
        totalEpisodes
          ? `Переглянуто ${watchedEpisodes} з ${totalEpisodes} серій`
          : undefined
      }
    >
      <span>
        {totalEpisodes ? (
          <>
            <span className="text-white">{watchedEpisodes}</span>
            <span className="text-white/50">/{totalEpisodes}</span>
          </>
        ) : (
          <span className="text-white/50">{watchedEpisodes || "—"}</span>
        )}
        <span className="text-white/50"> сер.</span>
      </span>
      {!!totalEpisodes && (
        <span className="h-0.5 w-full overflow-hidden rounded-full bg-white/15">
          <span
            className={cn(
              "block h-full rounded-full transition-all duration-500",
              accent ?? "bg-white"
            )}
            style={{ width: `${progress}%` }}
          />
        </span>
      )}
    </span>
  );
};

const describe = (item: IListItem) =>
  [
    item.format && MEDIA_FORMAT_LABELS[item.format],
    item.seasonYear,
    item.studios?.[0],
    item.countryOfOrigin && getCountryLabel(item.countryOfOrigin),
  ]
    .filter(Boolean)
    .join(" · ");

/** One title as a row of a list: the short form or the detailed one. */
const MediaRow = ({
  extraBadge,
  itemIdx,
  mediaData,
  renderMenu,
  showStatus,
  variant,
}: MediaRowProps) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const isDetailed = variant === "details";

  const {
    image,
    name,
    _creationTime,
    isFavorite,
    rate,
    status,
    totalEpisodes,
    watchedEpisodes,
    genres,
    averageScore,
    comment,
  } = mediaData;
  const partLabel = getPartLabel(mediaData);
  const meta = isDetailed ? describe(mediaData) : "";
  const href = getAnimeHref(mediaData);

  return (
    <div
      className={cn(
        // content-visibility: off-screen rows skip layout and paint.
        "group relative flex items-center gap-3 border-b border-neutral-800 px-2 transition-colors [content-visibility:auto] hover:bg-white/[0.03] md:gap-4",
        isDetailed
          ? "py-3 [contain-intrinsic-size:auto_121px] md:[contain-intrinsic-size:auto_137px]"
          : "py-2 [contain-intrinsic-size:auto_73px]",
        { "bg-white/[0.05]": isMenuOpen }
      )}
    >
      <div
        className={cn(
          "relative shrink-0 overflow-hidden bg-neutral-900",
          isDetailed ? "h-24 w-16 md:h-28 md:w-20" : "h-14 w-10"
        )}
      >
        <Image
          alt={name}
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          fetchPriority={itemIdx < EAGER_POSTERS ? "high" : "auto"}
          fill
          loading={itemIdx < EAGER_POSTERS ? "eager" : "lazy"}
          sizes={isDetailed ? "80px" : "40px"}
          src={image}
        />
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        {partLabel && (
          <span className="text-[10px] font-semibold tracking-wider text-white/60 uppercase">
            {partLabel}
          </span>
        )}
        <div className="flex min-w-0 items-center gap-2">
          <span
            className={cn(
              "truncate font-medium text-white",
              isDetailed && "md:text-lg"
            )}
            title={name}
          >
            {name}
          </span>
          {isFavorite && (
            <Heart
              aria-label="В улюблених"
              className="h-3.5 w-3.5 shrink-0 fill-red-500 stroke-red-500"
            />
          )}
          {extraBadge && (
            <span className="relative z-20 flex">{extraBadge}</span>
          )}
        </div>

        {meta && (
          <span className="text-muted-foreground truncate text-xs">{meta}</span>
        )}

        {isDetailed && !!genres?.length && (
          <div className="mt-1 hidden flex-wrap gap-1 md:flex">
            {genres.slice(0, GENRES_SHOWN).map((genre) => (
              <span
                className="text-muted-foreground rounded-full border border-gray-700 px-2 py-0.5 text-[11px]"
                key={genre}
              >
                {getGenreLabel(genre)}
              </span>
            ))}
          </div>
        )}

        {isDetailed && comment && (
          <p
            className="text-muted-foreground mt-1 line-clamp-1 text-xs italic"
            title={comment}
          >
            {comment}
          </p>
        )}
      </div>

      {showStatus && <StatusCell status={status} />}

      <EpisodesCell
        isWide={isDetailed}
        status={status}
        totalEpisodes={totalEpisodes}
        watchedEpisodes={watchedEpisodes}
      />

      {isDetailed && (
        <>
          <span
            className="text-muted-foreground hidden w-14 shrink-0 items-center gap-1 text-xs tabular-nums md:flex"
            title="Оцінка AniList"
          >
            {averageScore ? (
              <>
                <Star className="h-3.5 w-3.5" />
                {averageScore}%
              </>
            ) : (
              "—"
            )}
          </span>
          <span
            className="text-muted-foreground hidden w-28 shrink-0 items-center gap-1 text-xs lg:flex"
            suppressHydrationWarning
            title={`Додано ${formatDate(_creationTime)}`}
          >
            <CalendarPlusIcon className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">
              {formatRelativeDate(_creationTime)}
            </span>
          </span>
        </>
      )}

      <span className="flex w-9 shrink-0 justify-center">
        {rate ? <RateRing rate={rate} /> : null}
      </span>

      {href && (
        <Link
          aria-label={name}
          className="absolute inset-0 z-10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white"
          href={href}
        />
      )}

      {renderMenu && (
        <span className="relative z-20 flex shrink-0">
          {renderMenu({ isHovered: isMenuOpen, onOpenChange: setIsMenuOpen })}
        </span>
      )}
    </div>
  );
};

export { MediaRow };
