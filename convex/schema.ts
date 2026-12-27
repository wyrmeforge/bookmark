import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { INDEX_NAMES } from "./shared/enums";
import { listItemFields } from "./validators/list_item";

export default defineSchema({
  lists: defineTable(listItemFields)
    .index(INDEX_NAMES.LISTS_BY_USER, ["user"])
    .index(INDEX_NAMES.LISTS_BY_USER_NAME, ["user", "name"])
    .index(INDEX_NAMES.LISTS_BY_USER_RATE, ["user", "rate"])
    .index(INDEX_NAMES.LISTS_BY_USER_SCORE, ["user", "averageScore"])
    .index(INDEX_NAMES.LISTS_BY_USER_STATUS, ["user", "status"])
    .index(INDEX_NAMES.LISTS_BY_USER_STATUS_NAME, ["user", "status", "name"])
    .index(INDEX_NAMES.LISTS_BY_USER_STATUS_RATE, ["user", "status", "rate"])
    .index(INDEX_NAMES.LISTS_BY_USER_STATUS_SCORE, [
      "user",
      "status",
      "averageScore",
    ])
    .index(INDEX_NAMES.LISTS_BY_USER_FAVORITE, ["user", "isFavorite"])
    .index(INDEX_NAMES.LISTS_BY_USER_FAVORITE_NAME, [
      "user",
      "isFavorite",
      "name",
    ])
    .index(INDEX_NAMES.LISTS_BY_USER_FAVORITE_RATE, [
      "user",
      "isFavorite",
      "rate",
    ])
    .index(INDEX_NAMES.LISTS_BY_USER_FAVORITE_SCORE, [
      "user",
      "isFavorite",
      "averageScore",
    ])
    .index(INDEX_NAMES.LISTS_BY_USER_MEDIA, ["user", "mediaApiId"])
    .index(INDEX_NAMES.LISTS_BY_USER_GROUP, ["user", "groupId"])
    .searchIndex(INDEX_NAMES.LISTS_BY_ITEM_NAME, {
      searchField: "name",
      filterFields: ["user"],
    }),
  users: defineTable({
    name: v.string(),
    nickname: v.optional(v.string()),
    avatar: v.optional(v.string()),
    tokenIdentifier: v.string(),
  }).index("by_token", ["tokenIdentifier"]),
});
