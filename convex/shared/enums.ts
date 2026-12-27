/** Statuses a list item can have. */
export const LIST_STATUSES = [
  "scheduled",
  "watching",
  "postponed",
  "abandoned",
  "completed",
] as const;

export type ListStatus = (typeof LIST_STATUSES)[number];

/** Tabs of the list: every status plus "all" and "favorite". */
export const LIST_FILTERS = ["all", ...LIST_STATUSES, "favorite"] as const;

export type ListFilter = (typeof LIST_FILTERS)[number];

export const isListStatus = (value: string): value is ListStatus =>
  (LIST_STATUSES as readonly string[]).includes(value);

/**
 * Fields the list can be sorted by: "added" is the creation time, "rate" the
 * user's own rating, "score" the AniList average score.
 */
export const LIST_SORT_FIELDS = ["added", "name", "rate", "score"] as const;

export type ListSortField = (typeof LIST_SORT_FIELDS)[number];

export const SORT_DIRECTIONS = ["asc", "desc"] as const;

export type SortDirection = (typeof SORT_DIRECTIONS)[number];

export interface ListSort {
  direction: SortDirection;
  field: ListSortField;
}

export const DEFAULT_LIST_SORT: ListSort = { field: "added", direction: "asc" };

/** AniList media formats. */
export const MEDIA_FORMATS = [
  "TV",
  "TV_SHORT",
  "MOVIE",
  "SPECIAL",
  "OVA",
  "ONA",
  "MUSIC",
] as const;

export type MediaFormat = (typeof MEDIA_FORMATS)[number];

/** Episode-count buckets: 1, 2–13, 14–26, 27 and more. */
export const EPISODE_RANGES = ["single", "short", "medium", "long"] as const;

export type EpisodeRange = (typeof EPISODE_RANGES)[number];

export interface ListFilters {
  countries?: string[];
  episodes?: EpisodeRange;
  formats?: MediaFormat[];
  genres?: string[];
  hideAdult?: boolean;
  minScore?: number;
  /** Part of the title, in any case. */
  name?: string;
  studios?: string[];
  yearFrom?: number;
  yearTo?: number;
}

export const INDEX_NAMES = {
  LISTS_BY_USER: "by_user",
  LISTS_BY_USER_NAME: "by_user_name",
  LISTS_BY_USER_RATE: "by_user_rate",
  LISTS_BY_USER_SCORE: "by_user_score",
  LISTS_BY_USER_STATUS: "by_user_status",
  LISTS_BY_USER_STATUS_NAME: "by_user_status_name",
  LISTS_BY_USER_STATUS_RATE: "by_user_status_rate",
  LISTS_BY_USER_STATUS_SCORE: "by_user_status_score",
  LISTS_BY_USER_FAVORITE: "by_user_favorite",
  LISTS_BY_USER_FAVORITE_NAME: "by_user_favorite_name",
  LISTS_BY_USER_FAVORITE_RATE: "by_user_favorite_rate",
  LISTS_BY_USER_FAVORITE_SCORE: "by_user_favorite_score",
  LISTS_BY_USER_MEDIA: "by_user_media",
  LISTS_BY_USER_GROUP: "by_user_group",
  LISTS_BY_ITEM_NAME: "by_item_name",
} as const;
