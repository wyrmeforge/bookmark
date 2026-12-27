import { v } from "convex/values";
import {
  EPISODE_RANGES,
  LIST_FILTERS,
  LIST_SORT_FIELDS,
  LIST_STATUSES,
  MEDIA_FORMATS,
  SORT_DIRECTIONS,
} from "../shared/enums";

export const statusValidator = v.union(
  ...LIST_STATUSES.map((status) => v.literal(status))
);

export const filterValidator = v.union(
  ...LIST_FILTERS.map((filter) => v.literal(filter))
);

export const sortValidator = v.object({
  field: v.union(...LIST_SORT_FIELDS.map((field) => v.literal(field))),
  direction: v.union(
    ...SORT_DIRECTIONS.map((direction) => v.literal(direction))
  ),
});

export const formatValidator = v.union(
  ...MEDIA_FORMATS.map((format) => v.literal(format))
);

export const listFiltersValidator = v.object({
  genres: v.optional(v.array(v.string())),
  formats: v.optional(v.array(formatValidator)),
  studios: v.optional(v.array(v.string())),
  countries: v.optional(v.array(v.string())),
  yearFrom: v.optional(v.number()),
  yearTo: v.optional(v.number()),
  episodes: v.optional(
    v.union(...EPISODE_RANGES.map((range) => v.literal(range)))
  ),
  minScore: v.optional(v.number()),
  name: v.optional(v.string()),
  hideAdult: v.optional(v.boolean()),
});

/** Details copied from AniList after an item is added; never sent by a client. */
export const aniListFields = {
  genres: v.optional(v.array(v.string())),
  seasonYear: v.optional(v.number()),
  format: v.optional(formatValidator),
  studios: v.optional(v.array(v.string())),
  countryOfOrigin: v.optional(v.string()),
  averageScore: v.optional(v.number()),
  isAdult: v.optional(v.boolean()),
  /** AniList ids of the prequels, sequels, parent story and side stories. */
  relatedMediaIds: v.optional(v.array(v.number())),
  /** AniList id of the franchise's first title, the same for all its parts. */
  franchiseId: v.optional(v.number()),
  /** Which season of its series a TV title is, when the series has more than one. */
  seasonNumber: v.optional(v.number()),
  /**
   * The same for every title of the user's list that one franchise joins:
   * a shared first title or a relation, in either direction. Set by
   * regroupUser after a sync or a delete.
   */
  groupId: v.optional(v.string()),
};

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

/** The stored document. */
export const listItemFields = {
  ...createListItemArgs,
  ...aniListFields,
  user: v.id("users"),
};
