import { useEffect, useRef } from "react";
import type { UseFormReturn } from "react-hook-form";
import { getCompletedCounts } from "@/entities/media";
import type { TMediaModifyFormValues } from "./schema";

type TCounts = Pick<TMediaModifyFormValues, "viewedCount" | "watchedEpisodes">;

interface IAutoFill {
  /** The counts as they were before the fill, to put back. */
  before: TCounts;
  /** The counts the fill wrote, to tell them from the user's own edits. */
  filled: TCounts;
}

/**
 * Fills the counters when the user marks a title completed or picks a
 * completed title, and takes that fill back when the status moves off
 * completed — unless the user has changed the numbers since. Watching the
 * last episode also counts as one view, taken back the same way if the
 * episodes go down again. It reacts only
 * to the user's own changes (watch callbacks with a field name), never to the
 * values a form opens with.
 */
export const useAutoFillCounts = ({
  watch,
  getValues,
  setValue,
}: Pick<
  UseFormReturn<TMediaModifyFormValues>,
  "watch" | "getValues" | "setValue"
>) => {
  const autoFill = useRef<IAutoFill | null>(null);
  /** The views before the last episode counted as one view. */
  const episodesFill = useRef<TCounts["viewedCount"] | null>(null);

  useEffect(() => {
    const subscription = watch((_, { name }) => {
      if (name !== "status" && name !== "unity_info") {
        return;
      }

      const {
        status,
        viewedCount,
        watchedEpisodes,
        unity_info: anime,
      } = getValues();

      if (status !== "completed") {
        const fill = autoFill.current;
        autoFill.current = null;
        if (
          fill &&
          viewedCount === fill.filled.viewedCount &&
          watchedEpisodes === fill.filled.watchedEpisodes
        ) {
          setValue("viewedCount", fill.before.viewedCount);
          setValue("watchedEpisodes", fill.before.watchedEpisodes);
        }
        return;
      }

      const filled: TCounts = getCompletedCounts({
        totalEpisodes: anime.episodes,
        viewedCount,
        watchedEpisodes,
      });
      // keep the first "before": a new anime while completed refills on top
      autoFill.current = {
        before: autoFill.current?.before ?? { viewedCount, watchedEpisodes },
        filled,
      };
      setValue("viewedCount", filled.viewedCount);
      setValue("watchedEpisodes", filled.watchedEpisodes);
    });

    return () => subscription.unsubscribe();
  }, [watch, getValues, setValue]);

  useEffect(() => {
    const subscription = watch((_, { name }) => {
      if (name !== "watchedEpisodes") {
        return;
      }
      const { viewedCount, watchedEpisodes, unity_info: anime } = getValues();
      const isAllWatched =
        Boolean(anime.episodes) && watchedEpisodes === anime.episodes;

      if (isAllWatched && !viewedCount) {
        episodesFill.current = viewedCount;
        setValue("viewedCount", 1, { shouldDirty: true });
      } else if (
        !isAllWatched &&
        episodesFill.current !== null &&
        viewedCount === 1
      ) {
        setValue("viewedCount", episodesFill.current, { shouldDirty: true });
        episodesFill.current = null;
      }
    });

    return () => subscription.unsubscribe();
  }, [watch, getValues, setValue]);
};
