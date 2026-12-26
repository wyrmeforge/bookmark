import type { Doc } from "@convex/dataModel";

export const MEDIA_STATUS_VALUES = [
  "all",
  "scheduled",
  "watching",
  "postponed",
  "abandoned",
  "completed",
  "favorite",
] as const;

export type TMediaStatus = (typeof MEDIA_STATUS_VALUES)[number];
export type TMediaId = Doc<"lists">["_id"];

export interface IListItemCommon {
  comment?: string;
  episodesCount?: number;
  image: string;
  isFavorite?: boolean;
  mediaApiId: string;
  name: string;
  rate?: number;
  status: TMediaStatus;
  viewedCount?: number;
  website?: string;
}

export interface IListItem extends IListItemCommon {
  _creationTime: number;
  _id: TMediaId;
  user: string;
}
export interface ICreateListItem extends IListItemCommon {}

export interface IUpdateListItem
  extends Partial<Omit<IListItemCommon, "image">> {}
