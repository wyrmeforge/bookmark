import { v } from "convex/values";
import { LEGACY_STATUSES, LIST_FILTERS, LIST_STATUSES } from "../shared/enums";

export const statusValidator = v.union(
  ...LIST_STATUSES.map((status) => v.literal(status))
);

export const filterValidator = v.union(
  ...LIST_FILTERS.map((filter) => v.literal(filter))
);

/** Fields a client sends when it creates a list item. */
export const createListItemArgs = {
  mediaApiId: v.string(),
  name: v.string(),
  image: v.string(),
  status: statusValidator,
  isFavorite: v.optional(v.boolean()),
  rate: v.optional(v.number()),
  viewedCount: v.optional(v.number()),
  watchedEpisodes: v.optional(v.number()),
  totalEpisodes: v.optional(v.number()),
  website: v.optional(v.string()),
  comment: v.optional(v.string()),
};

/** Fields a client may change later; the AniList title itself is fixed. */
export const updateListItemArgs = v.object({
  name: v.optional(v.string()),
  status: v.optional(statusValidator),
  isFavorite: v.optional(v.boolean()),
  rate: v.optional(v.number()),
  viewedCount: v.optional(v.number()),
  watchedEpisodes: v.optional(v.number()),
  website: v.optional(v.string()),
  comment: v.optional(v.string()),
});

/** The stored document. Legacy fields stay until migrations:normalizeLists has run. */
export const listItemFields = {
  ...createListItemArgs,
  user: v.id("users"),
  status: v.union(
    statusValidator,
    ...LEGACY_STATUSES.map((status) => v.literal(status))
  ),
  /** @deprecated replaced by totalEpisodes and watchedEpisodes */
  episodesCount: v.optional(v.number()),
};
