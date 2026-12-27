import { paginationOptsValidator } from "convex/server";
import { v } from "convex/values";
import { stream } from "convex-helpers/server/stream";
import { internal } from "./_generated/api";
import type { Doc } from "./_generated/dataModel";
import { mutation, query } from "./_generated/server";
import { byRelease, regroupUser } from "./groups";
import { getOwnedListItem, getUserId } from "./helpers";
import schema from "./schema";
import type {
  EpisodeRange,
  ListFilter,
  ListFilters,
  ListSort,
} from "./shared/enums";
import { DEFAULT_LIST_SORT, INDEX_NAMES, LIST_FILTERS } from "./shared/enums";
import {
  createListItemArgs,
  filterValidator,
  listFiltersValidator,
  sortValidator,
  updateListItemArgs,
} from "./validators/list_item";

const ERRORS = {
  ITEM_ALREADY_EXISTS: "ITEM_ALREADY_EXISTS",
  NO_FIELDS_TO_UPDATE: "NO_FIELDS_TO_UPDATE",
} as const;

const SEARCH_LIMIT = 5;

export const createListItem = mutation({
  args: createListItemArgs,
  handler: async (
    ctx,
    args
  ): Promise<{ success: boolean; error?: string; id?: string }> => {
    const userId = await getUserId(ctx);

    const existingItem = await ctx.db
      .query("lists")
      .withIndex(INDEX_NAMES.LISTS_BY_USER_MEDIA, (q) =>
        q.eq("user", userId).eq("mediaApiId", args.mediaApiId)
      )
      .first();

    if (existingItem) {
      return { success: false, error: ERRORS.ITEM_ALREADY_EXISTS };
    }

    const id = await ctx.db.insert("lists", { ...args, user: userId });
    await ctx.scheduler.runAfter(0, internal.anilist.syncItems, { ids: [id] });
    return { success: true, id };
  },
});

const INDEXES_BY_SORT = {
  all: {
    added: INDEX_NAMES.LISTS_BY_USER,
    name: INDEX_NAMES.LISTS_BY_USER_NAME,
    rate: INDEX_NAMES.LISTS_BY_USER_RATE,
    score: INDEX_NAMES.LISTS_BY_USER_SCORE,
  },
  status: {
    added: INDEX_NAMES.LISTS_BY_USER_STATUS,
    name: INDEX_NAMES.LISTS_BY_USER_STATUS_NAME,
    rate: INDEX_NAMES.LISTS_BY_USER_STATUS_RATE,
    score: INDEX_NAMES.LISTS_BY_USER_STATUS_SCORE,
  },
  favorite: {
    added: INDEX_NAMES.LISTS_BY_USER_FAVORITE,
    name: INDEX_NAMES.LISTS_BY_USER_FAVORITE_NAME,
    rate: INDEX_NAMES.LISTS_BY_USER_FAVORITE_RATE,
    score: INDEX_NAMES.LISTS_BY_USER_FAVORITE_SCORE,
  },
} as const;

const EPISODE_BOUNDS: Record<EpisodeRange, [number, number]> = {
  single: [1, 1],
  short: [2, 13],
  medium: [14, 26],
  long: [27, Number.POSITIVE_INFINITY],
};

/** Most rows one page may read while skipping items the filters drop. */
const MAX_ROWS_READ = 1000;

const hasAny = (values: string[] | undefined, wanted: string[]) =>
  wanted.some((value) => values?.includes(value));

const inRange = (value: number | undefined, min?: number, max?: number) =>
  value !== undefined &&
  value >= (min ?? Number.NEGATIVE_INFINITY) &&
  value <= (max ?? Number.POSITIVE_INFINITY);

const includesValue = <T extends string>(wanted: T[], value: T | undefined) =>
  value !== undefined && wanted.includes(value);

type FilterCheck = (item: Doc<"lists">, filters: ListFilters) => boolean;

/** One check per filter; each passes when its filter is not set. */
const FILTER_CHECKS: FilterCheck[] = [
  (item, { hideAdult }) => !(hideAdult && item.isAdult),
  (item, { genres }) =>
    !genres?.length || genres.every((genre) => item.genres?.includes(genre)),
  (item, { formats }) =>
    !formats?.length || includesValue(formats, item.format),
  (item, { studios }) => !studios?.length || hasAny(item.studios, studios),
  (item, { countries }) =>
    !countries?.length || includesValue(countries, item.countryOfOrigin),
  (item, { yearFrom, yearTo }) =>
    (yearFrom === undefined && yearTo === undefined) ||
    inRange(item.seasonYear, yearFrom, yearTo),
  (item, { episodes }) =>
    !episodes || inRange(item.totalEpisodes, ...EPISODE_BOUNDS[episodes]),
  (item, { minScore }) =>
    minScore === undefined || (item.averageScore ?? 0) >= minScore,
  (item, { name }) =>
    !name?.trim() ||
    item.name.toLocaleLowerCase().includes(name.trim().toLocaleLowerCase()),
];

const matchesFilters = (item: Doc<"lists">, filters: ListFilters) =>
  FILTER_CHECKS.every((check) => check(item, filters));

const inTab = (item: Doc<"lists">, filter: ListFilter) =>
  filter === "all" ||
  (filter === "favorite" ? item.isFavorite === true : item.status === filter);

const SORT_VALUES: Record<
  ListSort["field"],
  (item: Doc<"lists">) => string | number | undefined
> = {
  added: () => undefined,
  name: (item) => item.name,
  rate: (item) => item.rate,
  score: (item) => item.averageScore,
};

/** Convex's order of the values a sort field holds: missing first, numbers, then strings by code point. */
const compareValues = (
  a: string | number | undefined,
  b: string | number | undefined
) => {
  if (a === b) {
    return 0;
  }
  if (a === undefined || b === undefined) {
    return a === undefined ? -1 : 1;
  }
  if (typeof a !== typeof b) {
    return typeof a === "number" ? -1 : 1;
  }
  if (typeof a === "number") {
    return a - (b as number);
  }
  const pointsA = [...a];
  const pointsB = [...(b as string)];
  for (let idx = 0; idx < Math.min(pointsA.length, pointsB.length); idx += 1) {
    const diff =
      (pointsA[idx].codePointAt(0) ?? 0) - (pointsB[idx].codePointAt(0) ?? 0);
    if (diff !== 0) {
      return diff;
    }
  }
  return pointsA.length - pointsB.length;
};

/** The order of the tab's index: the sort field, then the time added. */
const compareInIndex = (
  a: Doc<"lists">,
  b: Doc<"lists">,
  { field, direction }: ListSort
) => {
  const ascending =
    compareValues(SORT_VALUES[field](a), SORT_VALUES[field](b)) ||
    a._creationTime - b._creationTime;
  return direction === "asc" ? ascending : -ascending;
};

/**
 * One page of the current user's list for a tab, in the chosen order and
 * narrowed by the filters. Unrated and unscored items sort below every
 * rating; names sort by character code. Genres must all match; formats,
 * studios and countries match any of the chosen ones.
 * With group, a franchise counts as one item: it stands where its first
 * title in this order stands, and that title carries every title of the
 * franchise the tab and the filters keep in groupItems, oldest first; its
 * other titles are left out of the list.
 * Paginate it with usePaginatedQuery from convex-helpers/react.
 */
export const getList = query({
  args: {
    filter: filterValidator,
    sort: v.optional(sortValidator),
    filters: v.optional(listFiltersValidator),
    group: v.optional(v.boolean()),
    paginationOpts: paginationOptsValidator,
  },
  handler: async (
    ctx,
    {
      filter,
      sort = DEFAULT_LIST_SORT,
      filters = {},
      group = false,
      paginationOpts,
    }
  ) => {
    const userId = await getUserId(ctx);
    const lists = stream(ctx.db, schema).query("lists");

    const tabByIndex = () => {
      if (filter === "all") {
        return lists.withIndex(INDEXES_BY_SORT.all[sort.field], (q) =>
          q.eq("user", userId)
        );
      }
      if (filter === "favorite") {
        return lists.withIndex(INDEXES_BY_SORT.favorite[sort.field], (q) =>
          q.eq("user", userId).eq("isFavorite", true)
        );
      }
      return lists.withIndex(INDEXES_BY_SORT.status[sort.field], (q) =>
        q.eq("user", userId).eq("status", filter)
      );
    };

    const shown = tabByIndex()
      .order(sort.direction)
      .filterWith(async (item) => matchesFilters(item, filters));

    if (!group) {
      return await shown.paginate({
        ...paginationOpts,
        maximumRowsRead: MAX_ROWS_READ,
      });
    }

    const membersByGroup = new Map<string, Promise<Doc<"lists">[]>>();
    const getMembers = (item: Doc<"lists">) => {
      const { groupId } = item;
      if (groupId === undefined) {
        return Promise.resolve([item]);
      }
      let members = membersByGroup.get(groupId);
      if (!members) {
        members = ctx.db
          .query("lists")
          .withIndex(INDEX_NAMES.LISTS_BY_USER_GROUP, (q) =>
            q.eq("user", userId).eq("groupId", groupId)
          )
          .collect()
          .then((found) =>
            found.filter(
              (member) =>
                inTab(member, filter) && matchesFilters(member, filters)
            )
          );
        membersByGroup.set(groupId, members);
      }
      return members;
    };

    return await shown
      .filterWith(async (item) =>
        (await getMembers(item)).every(
          (member) => compareInIndex(item, member, sort) <= 0
        )
      )
      .map(async (item) => {
        const members = await getMembers(item);
        return members.length > 1
          ? { ...item, groupItems: [...members].sort(byRelease) }
          : item;
      })
      .paginate({ ...paginationOpts, maximumRowsRead: MAX_ROWS_READ });
  },
});

const countBy = (values: (string | undefined)[]) => {
  const counts = new Map<string, number>();
  for (const value of values) {
    if (value) {
      counts.set(value, (counts.get(value) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .sort(([a, countA], [b, countB]) => countB - countA || a.localeCompare(b))
    .map(([value, count]) => ({ value, count }));
};

/**
 * The filter options that exist in the current user's list, most common
 * first, so the panel offers only choices that can match.
 */
export const getListFacets = query({
  handler: async (ctx) => {
    const userId = await getUserId(ctx);
    const items = await ctx.db
      .query("lists")
      .withIndex(INDEX_NAMES.LISTS_BY_USER, (q) => q.eq("user", userId))
      .collect();

    const years = items
      .map((item) => item.seasonYear)
      .filter((year): year is number => year !== undefined);

    return {
      genres: countBy(items.flatMap((item) => item.genres ?? [])),
      formats: countBy(items.map((item) => item.format)),
      studios: countBy(items.flatMap((item) => item.studios ?? [])),
      countries: countBy(items.map((item) => item.countryOfOrigin)),
      years: years.length
        ? { min: Math.min(...years), max: Math.max(...years) }
        : null,
      hasAdult: items.some((item) => item.isAdult),
    };
  },
});

/** Full-text search in the current user's list by name. */
export const searchMedia = query({
  args: { value: v.string() },
  handler: async (ctx, { value }) => {
    const userId = await getUserId(ctx);
    const searchQuery = value.trim();

    if (!searchQuery) {
      return [];
    }

    return await ctx.db
      .query("lists")
      .withSearchIndex(INDEX_NAMES.LISTS_BY_ITEM_NAME, (q) =>
        q.search("name", searchQuery).eq("user", userId)
      )
      .take(SEARCH_LIMIT);
  },
});

/** Most AniList ids one getListItemsByMediaIds call may look up. */
const MAX_MEDIA_IDS = 100;

/** The current user's list items among the given AniList ids. */
export const getListItemsByMediaIds = query({
  args: { mediaApiIds: v.array(v.string()) },
  handler: async (ctx, { mediaApiIds }) => {
    const userId = await getUserId(ctx);
    const ids = [...new Set(mediaApiIds)].slice(0, MAX_MEDIA_IDS);

    const items = await Promise.all(
      ids.map((mediaApiId) =>
        ctx.db
          .query("lists")
          .withIndex(INDEX_NAMES.LISTS_BY_USER_MEDIA, (q) =>
            q.eq("user", userId).eq("mediaApiId", mediaApiId)
          )
          .first()
      )
    );

    return items.flatMap((item) =>
      item
        ? [{ id: item._id, mediaApiId: item.mediaApiId, name: item.name }]
        : []
    );
  },
});

/** The current user's list item for one AniList id, or null if it is not in the list. */
export const getListItemByMediaId = query({
  args: { mediaApiId: v.string() },
  handler: async (ctx, { mediaApiId }) => {
    const userId = await getUserId(ctx);

    return await ctx.db
      .query("lists")
      .withIndex(INDEX_NAMES.LISTS_BY_USER_MEDIA, (q) =>
        q.eq("user", userId).eq("mediaApiId", mediaApiId)
      )
      .first();
  },
});

/** A list item of the current user, or null if it is gone or not theirs. */
export const getListItemById = query({
  args: { id: v.id("lists") },
  handler: async (ctx, { id }) => {
    const userId = await getUserId(ctx);
    const item = await ctx.db.get(id);

    return item?.user === userId ? item : null;
  },
});

export const updateListItem = mutation({
  args: {
    id: v.id("lists"),
    newData: updateListItemArgs,
  },
  handler: async (
    ctx,
    { id, newData }
  ): Promise<{ success: boolean; error?: string }> => {
    await getOwnedListItem(ctx, id);

    const updateData = Object.fromEntries(
      Object.entries(newData).filter(([, value]) => value !== undefined)
    );

    if (Object.keys(updateData).length === 0) {
      return { success: false, error: ERRORS.NO_FIELDS_TO_UPDATE };
    }

    await ctx.db.patch(id, updateData);
    return { success: true };
  },
});

export const deleteListItem = mutation({
  args: { id: v.id("lists") },
  handler: async (ctx, { id }): Promise<{ success: boolean }> => {
    const item = await getOwnedListItem(ctx, id);
    await ctx.db.delete("lists", id);
    await regroupUser(ctx, item.user);
    return { success: true };
  },
});

/**
 * Number of items in each tab of the current user's list, counting only the
 * items the filters keep.
 */
export const getListModulesCount = query({
  args: { filters: v.optional(listFiltersValidator) },
  handler: async (ctx, { filters = {} }) => {
    const userId = await getUserId(ctx);

    const allLists = (
      await ctx.db
        .query("lists")
        .withIndex(INDEX_NAMES.LISTS_BY_USER, (q) => q.eq("user", userId))
        .collect()
    ).filter((item) => matchesFilters(item, filters));

    const counts = Object.fromEntries(
      LIST_FILTERS.map((filter) => [filter, 0])
    ) as Record<ListFilter, number>;

    for (const item of allLists) {
      if (item.isFavorite) {
        counts.favorite += 1;
      }
      counts[item.status] += 1;
    }

    counts.all = allLists.length;

    return counts;
  },
});

const PREVIEW_SIZE = 3;

/**
 * Posters of the last titles added to each tab that the filters keep,
 * newest first.
 */
export const getListPreviews = query({
  args: { filters: v.optional(listFiltersValidator) },
  handler: async (ctx, { filters = {} }) => {
    const userId = await getUserId(ctx);

    const previews = Object.fromEntries(
      LIST_FILTERS.map((filter) => [filter, [] as string[]])
    ) as Record<ListFilter, string[]>;

    const newestFirst = ctx.db
      .query("lists")
      .withIndex(INDEX_NAMES.LISTS_BY_USER, (q) => q.eq("user", userId))
      .order("desc");

    for await (const item of newestFirst) {
      if (!matchesFilters(item, filters)) {
        continue;
      }
      const tabs: ListFilter[] = ["all", item.status];
      if (item.isFavorite) {
        tabs.push("favorite");
      }
      for (const tab of tabs) {
        if (previews[tab].length < PREVIEW_SIZE) {
          previews[tab].push(item.image);
        }
      }
      if (LIST_FILTERS.every((tab) => previews[tab].length >= PREVIEW_SIZE)) {
        break;
      }
    }

    return previews;
  },
});
