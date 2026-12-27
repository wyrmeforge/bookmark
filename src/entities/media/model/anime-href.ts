import { getAnimeRoute } from "@/shared/config";
import type { IListItem } from "./types";

/**
 * The page of a list item's title. Titles added before AniList keep a Kitsu
 * id and poster: they have no AniList page, so no link.
 */
export const getAnimeHref = ({ image, mediaApiId }: IListItem) =>
  image.includes("anilist.co") ? getAnimeRoute(mediaApiId) : undefined;
