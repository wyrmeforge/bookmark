import { mutation, query } from "./_generated/server";
import { getUserId } from "./helpers";

export const store = mutation(async ({ db, auth }) => {
  const identity = await auth.getUserIdentity();

  if (!identity) {
    throw new Error("Called storeUser without authentication present");
  }

  const user = await db
    .query("users")
    .withIndex("by_token", (q) =>
      q.eq("tokenIdentifier", identity.tokenIdentifier)
    )
    .unique();

  const userName = identity.name || identity.nickname || identity.email;

  if (!userName) {
    throw new Error("User name is required");
  }

  if (user !== null) {
    if (user.name !== userName) {
      await db.patch(user._id, { name: userName });
    }
    return user._id;
  }

  return db.insert("users", {
    name: userName,
    avatar: identity.pictureUrl || identity?.profileUrl,
    nickname: identity.nickname,
    friends: [],
    tokenIdentifier: identity.tokenIdentifier,
  });
});

export const getCurrentUser = query({
  handler: async (ctx) => {
    const userId = await getUserId(ctx);
    return await ctx.db.get(userId);
  },
});
