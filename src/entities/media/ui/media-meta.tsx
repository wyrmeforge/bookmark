import { CalendarPlusIcon } from "lucide-react";
import Link from "next/link";
import { formatDate, formatRelativeDate } from "@/shared/lib/format-date";
import { cn } from "@/shared/lib/utils";
import { getRateTier } from "../config/rate-tiers";
import type { IListItem } from "../model/types";

interface MediaMetaProps {
  createdAt: number;
  /** Which part of its franchise the title is, above the title. */
  partLabel?: string;
  rate: IListItem["rate"];
  title: IListItem["name"];
  /** Makes the title a link to this page. */
  titleHref?: string;
}

const RING_RADIUS = 16;
const RING_LENGTH = 2 * Math.PI * RING_RADIUS;

/** The rate as a ring filled to rate/10, in the colour of its tier. */
export const RateRing = ({ rate }: { rate: number }) => {
  const tier = getRateTier(rate);

  return (
    <div
      className={cn(
        "relative flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-black/65 md:h-9 md:w-9",
        tier.glow
      )}
      title={`${rate} / 10 · ${tier.label}`}
    >
      <svg
        aria-hidden="true"
        className={cn("absolute inset-0 h-full w-full -rotate-90", tier.text)}
        viewBox="0 0 40 40"
      >
        <circle
          className="stroke-white/15"
          cx="20"
          cy="20"
          fill="none"
          r={RING_RADIUS}
          strokeWidth="3.5"
        />
        <circle
          className="transition-[stroke-dashoffset] duration-700 ease-out"
          cx="20"
          cy="20"
          fill="none"
          r={RING_RADIUS}
          stroke="currentColor"
          strokeDasharray={RING_LENGTH}
          strokeDashoffset={RING_LENGTH * (1 - rate / 10)}
          strokeLinecap="round"
          strokeWidth="3.5"
        />
      </svg>
      <span className="relative text-[11px] font-bold text-white tabular-nums md:text-sm">
        {rate}
      </span>
    </div>
  );
};

export const MediaMeta = ({
  title,
  rate,
  createdAt,
  partLabel,
  titleHref,
}: MediaMetaProps) => (
  <div className="absolute inset-x-0 bottom-0 z-20 bg-linear-to-t from-black via-black/70 to-transparent px-2.5 pt-14 pb-2.5 md:px-4 md:pt-24 md:pb-4">
    <div className="flex items-end gap-2 md:gap-3">
      <div className="min-w-0 flex-1">
        {partLabel && (
          <p className="mb-0.5 text-[10px] font-semibold tracking-wider text-white/70 uppercase md:mb-1 md:text-xs">
            {partLabel}
          </p>
        )}
        <h3 className="line-clamp-2 text-sm leading-tight font-semibold text-white drop-shadow-md transition-transform duration-300 group-hover:-translate-y-0.5 md:text-lg">
          {titleHref ? (
            <Link
              className="underline-offset-4 hover:underline"
              href={titleHref}
            >
              {title}
            </Link>
          ) : (
            title
          )}
        </h3>
        <p
          className="mt-1 hidden items-center gap-1 text-xs text-white/60 md:flex"
          suppressHydrationWarning
          title={`Додано ${formatDate(createdAt)}`}
        >
          <CalendarPlusIcon className="h-3.5 w-3.5" />
          {formatRelativeDate(createdAt)}
        </p>
      </div>
      {!!rate && <RateRing rate={rate} />}
    </div>
  </div>
);
