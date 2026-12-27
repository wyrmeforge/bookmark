import type { api } from "@convex/api";
import type { Doc, Id } from "@convex/dataModel";
import type { FunctionArgs } from "convex/server";

export {
  DEFAULT_LIST_SORT,
  EPISODE_RANGES,
  type EpisodeRange as TEpisodeRange,
  isListStatus,
  LIST_FILTERS,
  LIST_SORT_FIELDS,
  LIST_STATUSES,
  type ListFilter as TMediaFilter,
  type ListFilters as TMediaListFilters,
  type ListSort as TMediaSort,
  type ListSortField as TMediaSortField,
  type ListStatus as TMediaStatus,
  MEDIA_FORMATS,
  type MediaFormat as TMediaFormat,
  type SortDirection as TSortDirection,
} from "@convex/shared/enums";

export type TMediaId = Id<"lists">;

export type IListItem = Doc<"lists">;

export type ICreateListItem = FunctionArgs<typeof api.lists.createListItem>;

export type IUpdateListItem = FunctionArgs<
  typeof api.lists.updateListItem
>["newData"];
