import { api } from "@convex/api";
import { useMutation } from "convex/react";
import { useRef } from "react";
import { toast } from "sonner";
import type { IListItem, TMediaStatus } from "@/entities/media";
import { getCompletedCounts, getFilterLabel } from "@/entities/media";

export interface UseMediaActionsReturn {
  changeStatus: (newStatus: TMediaStatus) => Promise<void>;
  setRate: (rate: number) => Promise<void>;
  setWatchedEpisodes: (watchedEpisodes: number) => Promise<void>;
  toggleFavorite: () => Promise<void>;
}

/** Changes to one list item made in place, without the edit form. */

export const useMediaActions = (item: IListItem): UseMediaActionsReturn => {
  const updateItem = useMutation(api.lists.updateListItem);
  /** The views before the last episode counted as one view, to put back. */
  const viewsBeforeLastEpisode = useRef<number | null>(null);

  const {
    _id: id,
    isFavorite,
    status,
    totalEpisodes,
    viewedCount,
    watchedEpisodes,
  } = item;

  const toggleFavorite = async () => {
    await updateItem({ id, newData: { isFavorite: !isFavorite } });
  };

  const changeStatus = async (newStatus: TMediaStatus) => {
    const counts =
      newStatus === "completed"
        ? getCompletedCounts({ totalEpisodes, viewedCount, watchedEpisodes })
        : {};

    await updateItem({ id, newData: { status: newStatus, ...counts } });

    toast.success(`Статус: ${getFilterLabel(newStatus)}`, {
      action: {
        label: "Скасувати",
        onClick: () =>
          updateItem({
            id,
            newData: {
              status,
              ...(newStatus === "completed" && {
                viewedCount: viewedCount ?? 0,
                watchedEpisodes: watchedEpisodes ?? 0,
              }),
            },
          }),
      },
    });
  };

  /** Watching the last episode also counts as one view, as in the edit form. */
  const setWatchedEpisodes = async (next: number) => {
    const isAllWatched = !!totalEpisodes && next >= totalEpisodes;
    let views: number | undefined;

    if (isAllWatched && !viewedCount) {
      viewsBeforeLastEpisode.current = viewedCount ?? 0;
      views = 1;
    } else if (
      !isAllWatched &&
      viewsBeforeLastEpisode.current !== null &&
      viewedCount === 1
    ) {
      views = viewsBeforeLastEpisode.current;
      viewsBeforeLastEpisode.current = null;
    }

    await updateItem({
      id,
      newData: { watchedEpisodes: next, viewedCount: views },
    });
  };

  const setRate = async (rate: number) => {
    await updateItem({ id, newData: { rate } });
  };

  return {
    toggleFavorite,
    changeStatus,
    setWatchedEpisodes,
    setRate,
  };
};
