import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { INDEX_NAMES } from "./shared/enums";
import { listItemFields } from "./validators/list_item";

export default defineSchema({
  lists: defineTable(listItemFields)
    .index(INDEX_NAMES.LISTS_BY_USER, ["user"])
    .index(INDEX_NAMES.LISTS_BY_USER_STATUS, ["user", "status"])
    .index(INDEX_NAMES.LISTS_BY_USER_FAVORITE, ["user", "isFavorite"])
    .index(INDEX_NAMES.LISTS_BY_USER_MEDIA, ["user", "mediaApiId"])
    .searchIndex(INDEX_NAMES.LISTS_BY_ITEM_NAME, {
      searchField: "name",
      filterFields: ["user"],
    }),
  users: defineTable({
    name: v.string(),
    nickname: v.optional(v.string()),
    avatar: v.optional(v.string()),
    tokenIdentifier: v.string(),
    /** @deprecated friends were removed; migrations:normalizeLists clears it */
    friends: v.optional(v.array(v.id("users"))),
  }).index("by_token", ["tokenIdentifier"]),
});
