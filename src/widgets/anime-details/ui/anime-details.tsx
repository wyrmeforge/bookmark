"use client";

import { api } from "@convex/api";
import { useQuery } from "convex/react";
import { RotateCw, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useMemo } from "react";
import type { IListItem } from "@/entities/media";
import { getGenreLabel, MEDIA_FORMAT_LABELS } from "@/entities/media";
import { getListsRoute, Routes } from "@/shared/config";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import { Skeleton } from "@/shared/ui/skeleton";
import type { IAnimeDetails } from "../api/use-anime-details";
import { useAnimeDetails } from "../api/use-anime-details";
import { BackButton } from "./back-button";
import { CharactersRow } from "./characters-row";
import { Description } from "./description";
import { ExternalLinks } from "./external-links";
import { InfoList } from "./info-list";
import { MyEntryPanel } from "./my-entry-panel";
import { RelatedRow } from "./related-row";
import { TagsList } from "./tags-list";
import { TrailerDialog } from "./trailer-dialog";

interface MessageProps {
  isRetrying?: boolean;
  /** Shown when the user can try again: a failed load, not a missing title. */
  onRetry?: () => void;
  text: string;
  title: string;
}

const Message = ({ isRetrying, onRetry, text, title }: MessageProps) => (
  <div className="flex flex-col items-center gap-3 px-6 py-24 text-center">
    <p className="text-lg text-white">{title}</p>
    <p className="text-muted-foreground text-sm">{text}</p>
    <div className="flex flex-wrap justify-center gap-2">
      {onRetry && (
        <Button disabled={isRetrying} onClick={onRetry} size="sm">
          <RotateCw className={cn({ "animate-spin": isRetrying })} />
          Спробувати ще раз
        </Button>
      )}
      <Link
        className="rounded-md border border-gray-500 px-3 py-1.5 text-sm transition-colors hover:border-white"
        href={Routes.Lists}
      >
        До моїх списків
      </Link>
    </div>
  </div>
);

/**
 * AniList banners are 1900×400: the banner keeps that shape at any width,
 * and on narrow screens stays tall enough to sit behind the poster.
 */
const BANNER_SIZE = "aspect-[19/4] min-h-80";

/**
 * The content starts over the banner; on wider screens the page runs under
 * the see-through header, so it starts below the header's 90px.
 */
const CONTENT_TOP = "pt-3 md:pt-32";

/** The page's shape while it loads, so nothing jumps when it arrives. */
const DetailsSkeleton = () => (
  <div aria-busy className="relative">
    <Skeleton
      className={cn(BANNER_SIZE, "absolute inset-x-0 top-0 rounded-none")}
    />
    <div
      className={cn(
        "relative mx-auto flex w-full max-w-6xl flex-col gap-8 px-2 md:px-6",
        CONTENT_TOP
      )}
    >
      <Skeleton className="size-10 rounded-full bg-white/10" />
      <div className="grid grid-cols-[7rem_minmax(0,1fr)] gap-x-4 gap-y-6 md:flex md:items-start md:gap-8">
        <div className="contents md:flex md:w-64 md:shrink-0 md:flex-col md:gap-6">
          <Skeleton className="col-start-1 row-start-1 aspect-[2/3] rounded-none bg-white/10" />
          <Skeleton className="col-span-2 row-start-2 h-28 rounded-xl md:h-[30rem]" />
        </div>
        <div className="contents md:flex md:min-w-0 md:flex-1 md:flex-col md:gap-5 md:pt-6">
          <div className="col-start-2 row-start-1 flex flex-col justify-end gap-3 pb-2 md:justify-start md:pb-0">
            <Skeleton className="h-8 w-2/3" />
            <Skeleton className="h-4 w-1/3" />
          </div>
          <div className="col-span-2 row-start-3 flex flex-col gap-5">
            <div className="flex gap-1.5">
              {["w-16", "w-20", "w-14", "w-24"].map((width) => (
                <Skeleton
                  className={cn("h-6 rounded-full", width)}
                  key={width}
                />
              ))}
            </div>
            <div className="flex flex-col gap-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-4/5" />
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-4">
              {["a", "b", "c", "d", "e", "f"].map((key) => (
                <Skeleton className="h-20 rounded-lg" key={key} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
);

interface HeadingProps {
  anime: IAnimeDetails;
  /** The user's own name for the title, shown first when it is in the list. */
  ownName?: string;
}

const Heading = ({ anime, ownName }: HeadingProps) => {
  const title = ownName || anime.title;
  // AniList's names under the user's one, each once
  const otherTitles = [
    ...new Set([anime.title, anime.romajiTitle, anime.nativeTitle]),
  ].filter((name): name is string => Boolean(name) && name !== title);
  // the status, episodes and dates are in the tiles below
  const meta = [
    anime.format && MEDIA_FORMAT_LABELS[anime.format],
    anime.seasonYear,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <header className="col-start-2 row-start-1 flex min-w-0 flex-col gap-1.5 self-end md:self-stretch">
      <h1 className="text-xl leading-tight font-bold [overflow-wrap:anywhere] drop-shadow-md md:text-4xl">
        {title}
      </h1>
      {!!otherTitles.length && (
        <p className="text-muted-foreground text-sm [overflow-wrap:anywhere] md:text-base">
          {otherTitles.join(" · ")}
        </p>
      )}
      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
        {anime.averageScore !== undefined && (
          <span
            className="flex items-center gap-1 font-semibold"
            title="Оцінка AniList"
          >
            <Star className="size-4 fill-amber-400 stroke-amber-400" />
            {anime.averageScore}%
          </span>
        )}
        {meta && <span className="text-white/70">{meta}</span>}
        {anime.trailerId && (
          <TrailerDialog title={title} youtubeId={anime.trailerId} />
        )}
      </div>
    </header>
  );
};

/** Marks which of the related and recommended titles the user already has. */
const useInListIds = (anime?: IAnimeDetails) => {
  const ids = useMemo(
    () =>
      anime
        ? [...anime.relations, ...anime.recommendations].map(({ id }) =>
            String(id)
          )
        : [],
    [anime]
  );
  const items = useQuery(
    api.lists.getListItemsByMediaIds,
    ids.length ? { mediaApiIds: ids } : "skip"
  );

  return useMemo(
    () => new Set((items ?? []).map(({ mediaApiId }) => Number(mediaApiId))),
    [items]
  );
};

/** One title's page: AniList's data about it and the user's own entry. */
export const AnimeDetails = ({ id }: { id: number }) => {
  const { anime, isLoading, isNotFound, isError, isRetrying, retry } =
    useAnimeDetails(id);
  const inList = useInListIds(anime);
  const item: IListItem | null | undefined = useQuery(
    api.lists.getListItemByMediaId,
    { mediaApiId: String(id) }
  );

  if (isLoading) {
    return <DetailsSkeleton />;
  }
  if (isNotFound) {
    return (
      <Message
        text="На AniList немає аніме з таким номером."
        title="Тайтл не знайдено"
      />
    );
  }
  if (isError || !anime) {
    return (
      <Message
        isRetrying={isRetrying}
        onRetry={retry}
        text="Не вдалося завантажити дані з AniList."
        title="Щось пішло не так"
      />
    );
  }

  return (
    <article className="relative">
      {/* the banner lies behind the content from the top of the page */}
      <div
        className={cn(
          "absolute inset-x-0 top-0 overflow-hidden",
          anime.bannerImage ? BANNER_SIZE : "h-80"
        )}
        style={{ backgroundColor: anime.color }}
      >
        {anime.bannerImage && (
          <Image
            alt=""
            className="object-cover"
            fill
            priority
            sizes="100vw"
            src={anime.bannerImage}
          />
        )}
        {/* the text stands on the picture: dim it, and fade it into the page */}
        <div className="bg-background/55 absolute inset-0" />
        <div className="absolute inset-x-0 top-0 h-24 bg-linear-to-b from-black/50 to-transparent" />
        <div className="from-background via-background/80 absolute inset-x-0 bottom-0 h-2/3 bg-linear-to-t to-transparent" />
      </div>

      <div
        className={cn(
          "relative mx-auto flex w-full max-w-6xl flex-col gap-8 px-2 md:px-6",
          CONTENT_TOP
        )}
      >
        <BackButton />
        {/*
          Phones: a grid of the poster beside the heading, then the entry,
          then the rest. Wider: two columns, poster and entry on the left,
          the heading and the rest on the right.
        */}
        <div className="grid grid-cols-[7rem_minmax(0,1fr)] gap-x-4 gap-y-6 md:flex md:items-start md:gap-8">
          <div className="contents md:flex md:w-64 md:shrink-0 md:flex-col md:gap-6">
            <div className="relative col-start-1 row-start-1 aspect-[2/3] overflow-hidden border border-white/10 shadow-xl">
              <Image
                alt={anime.title}
                className="object-cover"
                fill
                priority
                sizes="(max-width: 767px) 112px, 256px"
                src={anime.coverImage}
              />
            </div>
            <div className="col-span-2 row-start-2">
              <MyEntryPanel anime={anime} item={item} />
            </div>
          </div>

          <div className="contents md:flex md:min-w-0 md:flex-1 md:flex-col md:gap-5 md:pt-6">
            <Heading anime={anime} ownName={item?.name} />
            <div className="col-span-2 row-start-3 flex min-w-0 flex-col gap-5">
              {!!anime.genres.length && (
                <ul className="flex flex-wrap gap-1.5">
                  {anime.genres.map((genre) => (
                    <li key={genre}>
                      <Link
                        className="text-muted-foreground block rounded-full border border-gray-700 px-2.5 py-0.5 text-xs transition-colors hover:border-white hover:text-white"
                        href={getListsRoute("genre", genre)}
                        title="Мої тайтли цього жанру"
                      >
                        {getGenreLabel(genre)}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              <Description text={anime.description} />
              <InfoList
                anime={anime}
                watchedEpisodes={item ? (item.watchedEpisodes ?? 0) : undefined}
              />
              <TagsList tags={anime.tags} />
              <ExternalLinks anime={anime} />
            </div>
          </div>
        </div>

        <RelatedRow
          inList={inList}
          items={anime.relations}
          title="Пов'язані тайтли"
        />
        <CharactersRow characters={anime.characters} />
        <RelatedRow
          inList={inList}
          items={anime.recommendations}
          title="Рекомендації"
        />
      </div>
    </article>
  );
};
