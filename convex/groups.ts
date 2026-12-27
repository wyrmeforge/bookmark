import { v } from "convex/values";
import type { Doc, Id } from "./_generated/dataModel";
import type { MutationCtx } from "./_generated/server";
import { internalMutation } from "./_generated/server";
import { INDEX_NAMES } from "./shared/enums";

/**
 * Joins the titles of one franchise in a user's list: the same first title on
 * AniList, or a direct relation (seasons, movies, side stories) named by
 * either title. Each group takes the smallest AniList id among its titles.
 */
const findGroupIds = (items: Doc<"lists">[]) => {
  const parent = items.map((_, idx) => idx);
  const find = (start: number): number => {
    let idx = start;
    while (parent[idx] !== idx) {
      parent[idx] = parent[parent[idx]];
      idx = parent[idx];
    }
    return idx;
  };
  const join = (a: number, b: number) => {
    parent[find(a)] = find(b);
  };

  const indexByMediaId = new Map<string, number[]>();
  const indexByFranchise = new Map<number, number>();
  items.forEach((item, idx) => {
    indexByMediaId.set(item.mediaApiId, [
      ...(indexByMediaId.get(item.mediaApiId) ?? []),
      idx,
    ]);
    if (item.franchiseId !== undefined) {
      const first = indexByFranchise.get(item.franchiseId);
      if (first === undefined) {
        indexByFranchise.set(item.franchiseId, idx);
      } else {
        join(idx, first);
      }
    }
  });

  items.forEach((item, idx) => {
    for (const relatedId of item.relatedMediaIds ?? []) {
      for (const other of indexByMediaId.get(String(relatedId)) ?? []) {
        join(other, idx);
      }
    }
  });

  const groupIdByRoot = new Map<number, string>();
  items.forEach((item, idx) => {
    const root = find(idx);
    const current = groupIdByRoot.get(root);
    if (
      current === undefined ||
      Number(item.mediaApiId) < Number(current) ||
      (Number(item.mediaApiId) === Number(current) && item.mediaApiId < current)
    ) {
      groupIdByRoot.set(root, item.mediaApiId);
    }
  });

  return items.map((_, idx) => groupIdByRoot.get(find(idx)) as string);
};

/** Sets groupId on every title of the user's list whose group changed. */
export const regroupUser = async (ctx: MutationCtx, userId: Id<"users">) => {
  const items = await ctx.db
    .query("lists")
    .withIndex(INDEX_NAMES.LISTS_BY_USER, (q) => q.eq("user", userId))
    .collect();
  const groupIds = findGroupIds(items);

  await Promise.all(
    items.map((item, idx) =>
      item.groupId === groupIds[idx]
        ? null
        : ctx.db.patch("lists", item._id, { groupId: groupIds[idx] })
    )
  );
};

export const regroupUsers = internalMutation({
  args: { userIds: v.array(v.id("users")) },
  handler: async (ctx, { userIds }) => {
    for (const userId of new Set(userIds)) {
      // biome-ignore lint/performance/noAwaitInLoops: one user's list at a time
      await regroupUser(ctx, userId);
    }
  },
});

/** Regroups every user's list: `npx convex run groups:regroupAll`. */
export const regroupAll = internalMutation({
  args: {},
  handler: async (ctx) => {
    for await (const user of ctx.db.query("users")) {
      await regroupUser(ctx, user._id);
    }
  },
});

/** Oldest first; titles with no year go last. */
export const byRelease = (a: Doc<"lists">, b: Doc<"lists">) =>
  (a.seasonYear ?? Number.POSITIVE_INFINITY) -
    (b.seasonYear ?? Number.POSITIVE_INFINITY) ||
  Number(a.mediaApiId) - Number(b.mediaApiId);
