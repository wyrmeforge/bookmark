"use client";

import type { LucideIcon } from "lucide-react";
import {
  BookOpen,
  Building2,
  CalendarDays,
  Clapperboard,
  Globe,
  Radio,
  Users,
} from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { getCountryLabel } from "@/entities/media";
import { getListsRoute } from "@/shared/config";
import { cn } from "@/shared/lib/utils";
import type { IAnimeDetails, TFuzzyDate } from "../api/use-anime-details";
import {
  AIRING_STATUS_LABELS,
  SEASON_LABELS,
  SOURCE_LABELS,
} from "../config/labels";

const pad = (value: number) => String(value).padStart(2, "0");

/** «12.04.2024», «04.2024» or «2024», as much as AniList knows. */
const formatFuzzyDate = (date?: TFuzzyDate) => {
  if (!date?.year) {
    return;
  }
  if (!date.month) {
    return String(date.year);
  }
  const monthYear = `${pad(date.month)}.${date.year}`;
  return date.day ? `${pad(date.day)}.${monthYear}` : monthYear;
};

const airingFormat = new Intl.DateTimeFormat("uk-UA", {
  day: "numeric",
  month: "long",
  hour: "2-digit",
  minute: "2-digit",
});

const numberFormat = new Intl.NumberFormat("uk-UA");

const getAired = ({ startDate, endDate, status }: IAnimeDetails) => {
  const start = formatFuzzyDate(startDate);
  const end = formatFuzzyDate(endDate);
  if (!start) {
    return;
  }
  if (end && end !== start) {
    return `${start} — ${end}`;
  }
  return status === "RELEASING" ? `з ${start}` : start;
};

/** The dot beside the airing status: lit and pulsing while it airs. */
const STATUS_DOTS: Record<string, string> = {
  RELEASING: "bg-lime-400 shadow-[0_0_8px] shadow-lime-400/70 animate-pulse",
  FINISHED: "bg-sky-400",
  NOT_YET_RELEASED: "bg-amber-400",
  HIATUS: "bg-orange-400",
  CANCELLED: "bg-red-500",
};

interface IFact {
  /** A line under the value, such as the dates of a season. */
  hint?: string;
  icon: LucideIcon;
  label: string;
  value?: ReactNode;
}

const Tile = ({ hint, icon: Icon, label, value }: IFact) => (
  <div className="flex min-w-0 flex-col gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] p-3 transition-colors hover:border-white/20 hover:bg-white/[0.06]">
    <span className="text-muted-foreground flex items-center gap-1.5 text-[11px] font-medium tracking-wide uppercase">
      <Icon className="size-3.5 shrink-0" />
      <span className="truncate">{label}</span>
    </span>
    <span className="text-sm font-semibold [overflow-wrap:anywhere] md:text-base">
      {value}
    </span>
    {hint && (
      <span
        className="text-muted-foreground text-xs [overflow-wrap:anywhere]"
        suppressHydrationWarning
      >
        {hint}
      </span>
    )}
  </div>
);

const StatusValue = ({ status }: { status: string }) => (
  <span className="flex items-center gap-2">
    <span
      className={cn(
        "size-2 shrink-0 rounded-full",
        STATUS_DOTS[status] ?? "bg-white/40"
      )}
    />
    {AIRING_STATUS_LABELS[status] ?? status}
  </span>
);

const getEpisodes = ({ episodes, duration }: IAnimeDetails) => {
  if (episodes && duration) {
    return `${episodes} × ${duration} хв`;
  }
  if (episodes) {
    return String(episodes);
  }
  return duration ? `${duration} хв` : undefined;
};

const MINUTE = 60;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** How often the countdown ticks: it shows minutes at most. */
const TICK_MS = 30_000;

/** «через 2 дн 5 год», «через 3 год 12 хв», «через 4 хв». */
const formatCountdown = (seconds: number) => {
  if (seconds <= 0) {
    return "вже вийшла";
  }
  const days = Math.floor(seconds / DAY);
  const hours = Math.floor((seconds % DAY) / HOUR);
  const minutes = Math.max(1, Math.floor((seconds % HOUR) / MINUTE));
  if (days) {
    return hours ? `через ${days} дн ${hours} год` : `через ${days} дн`;
  }
  return hours ? `через ${hours} год ${minutes} хв` : `через ${minutes} хв`;
};

/** The current time in seconds, refreshed while the page is open. */
const useNowSeconds = () => {
  const [now, setNow] = useState(() => Date.now() / 1000);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now() / 1000), TICK_MS);
    return () => clearInterval(timer);
  }, []);

  return now;
};

const getBehind = (episode: number, watched: number) => {
  // the episodes before the next one are out
  return Math.max(episode - 1 - watched, 0);
};

interface NextEpisodeProps {
  airingAt: number;
  episode: number;
  /** The user's watched episodes, when the title is in their list. */
  watchedEpisodes?: number;
}

/**
 * The next episode of an airing title, set apart from the other facts: when
 * it airs, counted down, and how many aired ones the user has yet to watch.
 */
const NextEpisode = ({
  airingAt,
  episode,
  watchedEpisodes,
}: NextEpisodeProps) => {
  const now = useNowSeconds();
  const behind =
    watchedEpisodes === undefined ? 0 : getBehind(episode, watchedEpisodes);

  return (
    <div className="col-span-full flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg border border-fuchsia-400/40 bg-linear-to-r from-fuchsia-500/15 to-transparent p-3">
      <Radio className="size-5 shrink-0 text-fuchsia-300" />
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="text-[11px] font-medium tracking-wide text-fuchsia-200/80 uppercase">
          Наступна серія
        </span>
        <span
          className="text-sm font-semibold md:text-base"
          suppressHydrationWarning
          title={airingFormat.format(airingAt * 1000)}
        >
          Серія {episode} · {formatCountdown(airingAt - now)}
        </span>
      </div>
      {behind > 0 && (
        <span className="rounded-full bg-fuchsia-400/15 px-2.5 py-1 text-xs text-fuchsia-100">
          Ви відстаєте на {behind} сер.
        </span>
      )}
    </div>
  );
};

/** Each studio links to the user's lists filtered to it. */
const StudioLinks = ({ studios }: { studios: string[] }) => (
  <span className="flex flex-wrap gap-x-2">
    {studios.map((studio, idx) => (
      <Link
        className="underline-offset-4 hover:underline"
        href={getListsRoute("studio", studio)}
        key={studio}
        title="Мої тайтли цієї студії"
      >
        {studio}
        {idx < studios.length - 1 && ","}
      </Link>
    ))}
  </span>
);

interface InfoListProps {
  anime: IAnimeDetails;
  /** The user's watched episodes, when the title is in their list. */
  watchedEpisodes?: number;
}

/**
 * The title's facts from AniList as tiles, those it has. The score and the
 * format stand under the name, so they are not repeated here.
 */
export const InfoList = ({ anime, watchedEpisodes }: InfoListProps) => {
  const season = [anime.season && SEASON_LABELS[anime.season], anime.seasonYear]
    .filter(Boolean)
    .join(" ");

  const facts: IFact[] = [
    {
      icon: Radio,
      label: "Статус",
      value: anime.status && <StatusValue status={anime.status} />,
    },
    { icon: Clapperboard, label: "Серії", value: getEpisodes(anime) },
    {
      icon: CalendarDays,
      label: "Сезон",
      value: season || getAired(anime),
      hint: season ? getAired(anime) : undefined,
    },
    {
      icon: Building2,
      label: anime.studios.length > 1 ? "Студії" : "Студія",
      value: anime.studios.length ? (
        <StudioLinks studios={anime.studios} />
      ) : undefined,
    },
    {
      icon: BookOpen,
      label: "Першоджерело",
      value: anime.source && (SOURCE_LABELS[anime.source] ?? anime.source),
    },
    {
      icon: Globe,
      label: "Країна",
      value: anime.countryOfOrigin && getCountryLabel(anime.countryOfOrigin),
    },
    {
      icon: Users,
      label: "У списках",
      value: anime.popularity
        ? numberFormat.format(anime.popularity)
        : undefined,
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-4">
      {anime.nextAiringEpisode && (
        <NextEpisode
          {...anime.nextAiringEpisode}
          watchedEpisodes={watchedEpisodes}
        />
      )}
      {facts.map((fact) =>
        fact.value ? <Tile key={fact.label} {...fact} /> : null
      )}
    </div>
  );
};
