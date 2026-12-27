import useSWR from "swr";
import type { TMediaFormat } from "@/entities/media";
import { fetcher } from "@/shared/api";
import { HOME_FEED_QUERY } from "./home-feed-query";

const PER_PAGE = 15;

type MediaSeason = "WINTER" | "SPRING" | "SUMMER" | "FALL";

interface FeedMedia {
  averageScore: number | null;
  coverImage: { extraLarge: string };
  episodes: number | null;
  format: TMediaFormat | null;
  id: number;
  title: { english: string | null; romaji: string };
}

interface HomeFeedResponse {
  season: { media: FeedMedia[] };
  trending: { media: FeedMedia[] };
}

export interface IFeedItem {
  episodes?: number;
  format?: TMediaFormat;
  id: number;
  image: string;
  name: string;
  score?: number;
}

const SEASONS: MediaSeason[] = ["WINTER", "SPRING", "SUMMER", "FALL"];

// AniList seasons: winter is January to March, and so on by quarter.
const getCurrentSeason = () => {
  const now = new Date();
  return {
    season: SEASONS[Math.floor(now.getMonth() / 3)],
    seasonYear: now.getFullYear(),
  };
};

const toItem = (media: FeedMedia): IFeedItem => ({
  id: media.id,
  name: media.title.english || media.title.romaji,
  image: media.coverImage.extraLarge,
  score: media.averageScore ?? undefined,
  format: media.format ?? undefined,
  episodes: media.episodes ?? undefined,
});

export const useHomeFeed = () => {
  const { data, error, isLoading } = useSWR<HomeFeedResponse>(
    [HOME_FEED_QUERY, { ...getCurrentSeason(), perPage: PER_PAGE }],
    fetcher,
    { revalidateOnFocus: false }
  );

  return {
    trending: data?.trending.media.map(toItem) ?? [],
    season: data?.season.media.map(toItem) ?? [],
    isLoading,
    isError: Boolean(error),
  };
};
