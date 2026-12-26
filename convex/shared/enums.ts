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

/**
 * Old documents may still hold a filter value as their status.
 * migrations:normalizeLists rewrites them; drop this once it has run.
 */
export const LEGACY_STATUSES = ["all", "favorite"] as const;

export const isListStatus = (value: string): value is ListStatus =>
  (LIST_STATUSES as readonly string[]).includes(value);

export const INDEX_NAMES = {
  LISTS_BY_USER: "by_user",
  LISTS_BY_USER_STATUS: "by_user_status",
  LISTS_BY_USER_FAVORITE: "by_user_favorite",
  LISTS_BY_USER_MEDIA: "by_user_media",
  LISTS_BY_ITEM_NAME: "by_item_name",
} as const;
