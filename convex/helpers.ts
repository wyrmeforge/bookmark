import type { Id } from "./_generated/dataModel";
import type { QueryCtx } from "./_generated/server";

export const getUserId = async (ctx: QueryCtx) => {
  const identity = await ctx.auth.getUserIdentity();

  if (!identity) {
    throw new Error("Unauthenticated call!");
  }

  const user = await ctx.db
    .query("users")
    .withIndex("by_token", (q) =>
      q.eq("tokenIdentifier", identity.tokenIdentifier)
    )
    .unique();

  if (!user?._id) {
    throw new Error("Unauthenticated call!");
  }

  return user._id;
};

/**
 * Loads a list item that belongs to the current user.
 * Throws the same error whether the item is missing or someone else's,
 * so callers cannot probe other users' ids.
 */
export const getOwnedListItem = async (ctx: QueryCtx, id: Id<"lists">) => {
  const userId = await getUserId(ctx);
  const item = await ctx.db.get(id);

  if (!item || item.user !== userId) {
    throw new Error("ITEM_NOT_FOUND");
  }

  return item;
};
