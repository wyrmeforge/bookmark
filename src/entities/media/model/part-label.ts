import { MEDIA_FORMAT_LABELS } from "../config/anilist-labels";
import type { IListItem } from "./types";

const SEASON_FORMATS: (IListItem["format"] | undefined)[] = [
  "TV",
  "TV_SHORT",
  "ONA",
];

/**
 * Which part of its franchise a title is: "Сезон 3" for a season, the format
 * ("Фільм", "OVA") for the rest of a franchise, nothing for a lone title.
 */
export const getPartLabel = (item: IListItem) => {
  if (item.seasonNumber) {
    return `Сезон ${item.seasonNumber}`;
  }

  const isInFranchise =
    (item.franchiseId !== undefined &&
      item.franchiseId !== Number(item.mediaApiId)) ||
    !!item.relatedMediaIds?.length;

  if (isInFranchise && item.format && !SEASON_FORMATS.includes(item.format)) {
    return MEDIA_FORMAT_LABELS[item.format];
  }
};
