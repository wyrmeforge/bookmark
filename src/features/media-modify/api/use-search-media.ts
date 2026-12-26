import { useMemo } from "react";
import useSWR from "swr";
import { fetcher } from "@/shared/api";
import { SEARCH_MEDIA_QUERY } from "./search-media-query";

interface MediaItem {
  bannerImage: string | null;
  coverImage: {
    extraLarge: string;
  };
  episodes: number | null;
  genres: string[];
  id: number;
  seasonYear: number | null;
  title: {
    english: string | null;
    native: string;
  };
}

interface SearchMediaResponse {
  Page: {
    media: MediaItem[];
  };
}

export const useSearchMedia = (searchValue?: string) => {
  const { data, isLoading } = useSWR<SearchMediaResponse>(
    searchValue ? [SEARCH_MEDIA_QUERY, { search: searchValue }] : null,
    fetcher
  );

  const animeList = useMemo(
    () =>
      data?.Page?.media?.map((item: MediaItem) => ({
        id: item.id,
        name: item.title.english || item.title.native,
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
