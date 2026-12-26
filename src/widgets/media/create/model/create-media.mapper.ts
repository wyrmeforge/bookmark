import type { ICreateListItem } from "@/entities/media/model/convex/constants";
import type { TMediaModifyFormValues } from "@/features/media-modify/model/helpers";

export const mapCreateMediaPayload = (
  formData: TMediaModifyFormValues
): ICreateListItem => {
  const { unity_info: unityInfo } = formData;

  return {
    mediaApiId: String(unityInfo.id),
    // the custom name field defaults to "", so fall back to the AniList title
    name: formData.name?.trim() || unityInfo.name,
    image: unityInfo.image,
    status: formData.status,
    isFavorite: Boolean(formData.isFavorite),
    rate: formData.rate,
    viewedCount: formData.viewedCount,
    watchedEpisodes: formData.watchedEpisodes,
    totalEpisodes: unityInfo.episodes,
    website: formData.website || undefined,
    comment: formData.comment || undefined,
  };
};
