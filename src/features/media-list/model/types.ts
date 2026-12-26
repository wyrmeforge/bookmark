import type {
  TMediaId,
  TMediaStatus,
} from "@/entities/media/model/convex/constants";

export interface UseMediaActionsProps {
  isFavorite?: boolean;
  mediaItemId: TMediaId;
}

export interface UseMediaActionsReturn {
  changeStatus: (newStatus: TMediaStatus) => Promise<void>;
  toggleFavorite: () => Promise<void>;
}
