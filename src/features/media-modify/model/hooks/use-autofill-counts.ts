import { useEffect } from "react";
import type { UseFormReturn } from "react-hook-form";
import type { TMediaModifyFormValues } from "../helpers";

/**
 * Fills the counters when the user marks a title completed or picks a
 * completed title. It reacts only to the user's own changes (watch callbacks
 * with a field name), never to the values a form opens with.
 */
export const useAutoFillCounts = ({
  watch,
  getValues,
  setValue,
}: Pick<
  UseFormReturn<TMediaModifyFormValues>,
  "watch" | "getValues" | "setValue"
>) => {
  useEffect(() => {
    const subscription = watch((_, { name }) => {
      if (name !== "status" && name !== "unity_info") {
        return;
      }

      const { status, viewedCount, unity_info: anime } = getValues();
      if (status !== "completed") {
        return;
      }

      setValue("viewedCount", Math.max(viewedCount ?? 0, 1));
      if (anime.episodes) {
        setValue("watchedEpisodes", anime.episodes);
      }
    });

    return () => subscription.unsubscribe();
  }, [watch, getValues, setValue]);
};
