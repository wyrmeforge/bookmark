import useSWR from "swr";
import { fetcher } from "@/shared/api";
import { MEDIA_BANNER_QUERY } from "./media-banner-query";

interface MediaBannerResponse {
  Media: {
    bannerImage: string | null;
  } | null;
}

/**
 * The AniList banner of a title already in the list (the list does not store
 * banners). Pass no id to skip: ids of titles added before AniList are Kitsu ids.
 */
export const useMediaBanner = (anilistId?: number) => {
  const { data, isLoading } = useSWR<MediaBannerResponse>(
    anilistId ? [MEDIA_BANNER_QUERY, { id: anilistId }] : null,
    fetcher,
    { revalidateOnFocus: false }
  );

  return {
    bannerImage: data?.Media?.bannerImage ?? undefined,
    isBannerLoading: isLoading,
  };
};
