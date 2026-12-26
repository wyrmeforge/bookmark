import type { api } from "@convex/api";
import type { Doc, Id } from "@convex/dataModel";
import type { FunctionArgs } from "convex/server";

export {
  isListStatus,
  LIST_FILTERS,
  LIST_STATUSES,
  type ListFilter as TMediaFilter,
  type ListStatus as TMediaStatus,
} from "@convex/shared/enums";

export type TMediaId = Id<"lists">;

export type IListItem = Doc<"lists">;

export type ICreateListItem = FunctionArgs<typeof api.lists.createListItem>;

export type IUpdateListItem = FunctionArgs<
  typeof api.lists.updateListItem
>["newData"];
