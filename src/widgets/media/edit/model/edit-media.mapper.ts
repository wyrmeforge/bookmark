import type {
  IListItem,
  IUpdateListItem,
} from "@/entities/media/model/convex/constants";
import type { TMediaModifyFormValues } from "@/features/media-modify/model/helpers";

export const mapListItemToFormValues = (
  item: IListItem
): TMediaModifyFormValues => ({
  unity_info: {
    id: Number(item.mediaApiId),
    name: item.name,
    image: item.image,
    episodes: item.totalEpisodes,
  },
  name: item.name,
  status: item.status,
  isFavorite: item.isFavorite ?? false,
  rate: item.rate,
  viewedCount: item.viewedCount,
  watchedEpisodes: item.watchedEpisodes,
  website: item.website ?? "",
  comment: item.comment ?? "",
});

export const mapEditMediaPayload = (
  formData: TMediaModifyFormValues
): IUpdateListItem => ({
  name: formData.name?.trim() || undefined,
  status: formData.status,
  isFavorite: Boolean(formData.isFavorite),
  rate: formData.rate,
  viewedCount: formData.viewedCount,
  watchedEpisodes: formData.watchedEpisodes,
  website: formData.website,
  comment: formData.comment,
});
