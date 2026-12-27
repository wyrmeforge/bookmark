import { useMemo } from "react";
import useSWR from "swr";
import type { TMediaFormat } from "@/entities/media";
import { MEDIA_FORMAT_LABELS } from "@/entities/media";
import { fetcher } from "@/shared/api";
import { SEARCH_MEDIA_QUERY } from "./search-media-query";

type MediaSeason = "WINTER" | "SPRING" | "SUMMER" | "FALL";

/** How the related title stands to the found one, as AniList names it. */
export type TMediaRelationType = "PREQUEL" | "SEQUEL" | "PARENT";

const RELATION_TYPES: readonly string[] = [
  "PREQUEL",
  "SEQUEL",
  "PARENT",
] satisfies TMediaRelationType[];

interface MediaTitle {
  english: string | null;
  native: string;
}

interface MediaItem {
  bannerImage: string | null;
  coverImage: {
    extraLarge: string;
  };
  episodes: number | null;
  format: TMediaFormat | null;
  genres: string[];
  id: number;
  relations: {
    edges: {
      node: { id: number; title: MediaTitle; type: string };
      relationType: string;
    }[];
  } | null;
  season: MediaSeason | null;
  seasonYear: number | null;
  startDate: {
    year: number | null;
  } | null;
  title: MediaTitle;
}

interface SearchMediaResponse {
  Page: {
    media: MediaItem[];
  };
}

export interface IMediaRelation {
  id: number;
  name: string;
  type: TMediaRelationType;
}

const SEASON_LABELS: Record<MediaSeason, string> = {
  WINTER: "Зима",
  SPRING: "Весна",
  SUMMER: "Літо",
  FALL: "Осінь",
};

const getTitle = (title: MediaTitle) => title.english || title.native;

const getDescription = (item: MediaItem) => {
  const year = item.seasonYear ?? item.startDate?.year;
  const season = item.season ? SEASON_LABELS[item.season] : undefined;
  const format = item.format
    ? (MEDIA_FORMAT_LABELS[item.format] ?? item.format)
    : undefined;

  return [
    format,
    [season, year].filter(Boolean).join(" ") || undefined,
    item.episodes ? `${item.episodes} еп.` : undefined,
  ]
    .filter(Boolean)
    .join(" · ");
};

const getRelations = (item: MediaItem): IMediaRelation[] =>
  (item.relations?.edges ?? []).flatMap(({ node, relationType }) =>
    node.type === "ANIME" && RELATION_TYPES.includes(relationType)
      ? [
          {
            id: node.id,
            name: getTitle(node.title),
            type: relationType as TMediaRelationType,
          },
        ]
      : []
  );

export const useSearchMedia = (searchValue?: string) => {
  const { data, isLoading } = useSWR<SearchMediaResponse>(
    searchValue ? [SEARCH_MEDIA_QUERY, { search: searchValue }] : null,
    fetcher
  );

  const animeList = useMemo(
    () =>
      data?.Page?.media?.map((item: MediaItem) => ({
        id: item.id,
        name: getTitle(item.title),
        description: getDescription(item) || undefined,
        relations: getRelations(item),
        image: item.coverImage.extraLarge,
        bannerImage: item.bannerImage ?? undefined,
        episodes: item.episodes ?? undefined,
        genres: item.genres,
        seasonYear: item.seasonYear ?? undefined,
      })) || [],
    [data]
  );

  return {
    animeList,
    isAnimeListLoading: isLoading,
  };
};
