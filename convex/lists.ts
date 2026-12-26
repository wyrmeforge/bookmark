import { paginationOptsValidator } from "convex/server";
import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getOwnedListItem, getUserId } from "./helpers";
import type { ListFilter } from "./shared/enums";
import { INDEX_NAMES, LIST_FILTERS } from "./shared/enums";
import {
  createListItemArgs,
  filterValidator,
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
    return { success: true, id };
  },
});

/** One page of the current user's list for a tab. */
export const getList = query({
  args: {
    filter: filterValidator,
    paginationOpts: paginationOptsValidator,
  },
  handler: async (ctx, { filter, paginationOpts }) => {
    const userId = await getUserId(ctx);
    const lists = ctx.db.query("lists");

    if (filter === "all") {
      return await lists
        .withIndex(INDEX_NAMES.LISTS_BY_USER, (q) => q.eq("user", userId))
        .paginate(paginationOpts);
    }

    if (filter === "favorite") {
      return await lists
        .withIndex(INDEX_NAMES.LISTS_BY_USER_FAVORITE, (q) =>
          q.eq("user", userId).eq("isFavorite", true)
        )
        .paginate(paginationOpts);
    }

    return await lists
      .withIndex(INDEX_NAMES.LISTS_BY_USER_STATUS, (q) =>
        q.eq("user", userId).eq("status", filter)
      )
      .paginate(paginationOpts);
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
    await getOwnedListItem(ctx, id);
    await ctx.db.delete(id);
    return { success: true };
  },
});

/** Number of items in each tab of the current user's list. */
export const getListModulesCount = query({
  handler: async (ctx) => {
    const userId = await getUserId(ctx);

    const allLists = await ctx.db
      .query("lists")
      .withIndex(INDEX_NAMES.LISTS_BY_USER, (q) => q.eq("user", userId))
      .collect();

    const counts = Object.fromEntries(
      LIST_FILTERS.map((filter) => [filter, 0])
    ) as Record<ListFilter, number>;

    for (const item of allLists) {
      if (item.isFavorite) {
        counts.favorite += 1;
      }
      if (item.status !== "all" && item.status !== "favorite") {
        counts[item.status] += 1;
      }
    }

    counts.all = allLists.length;

    return counts;
  },
});
