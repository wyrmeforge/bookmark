import type { Doc } from "./_generated/dataModel";
import { internalMutation } from "./_generated/server";
import { isListStatus } from "./shared/enums";

const listItemPatch = (item: Doc<"lists">) => {
  const patch: Partial<Doc<"lists">> = {};

  if (!isListStatus(item.status)) {
    patch.status = "scheduled";
    if (item.status === "favorite") {
      patch.isFavorite = true;
    }
  }

  if (item.episodesCount !== undefined) {
    // episodesCount was prefilled with the AniList episode total
    patch.totalEpisodes = item.totalEpisodes ?? item.episodesCount;
    if (item.status === "completed" && item.watchedEpisodes === undefined) {
      patch.watchedEpisodes = item.episodesCount;
    }
    patch.episodesCount = undefined;
  }

  return Object.keys(patch).length > 0 ? patch : null;
};

/**
 * One-off: bring old documents to the current data model.
 *   npx convex run migrations:normalizeLists            (dev)
 *   npx convex run migrations:normalizeLists --prod     (production)
 * Safe to run more than once. After it has run on every deployment,
 * remove the legacy fields from convex/schema.ts and validators/list_item.ts.
 */
export const normalizeLists = internalMutation({
  args: {},
  handler: async (ctx) => {
    const lists = await ctx.db.query("lists").collect();
    const listPatches = lists.flatMap((item) => {
      const patch = listItemPatch(item);
      return patch ? [ctx.db.patch(item._id, patch)] : [];
    });

    const users = await ctx.db.query("users").collect();
    const userPatches = users
      .filter((user) => user.friends !== undefined)
      .map((user) => ctx.db.patch(user._id, { friends: undefined }));

    await Promise.all([...listPatches, ...userPatches]);

    return {
      listsPatched: listPatches.length,
      usersPatched: userPatches.length,
    };
  },
});
