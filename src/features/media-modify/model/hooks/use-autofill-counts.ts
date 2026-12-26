import { useEffect } from "react";
import type { UseFormSetValue } from "react-hook-form";
import type { TMediaModifyFormValues } from "../helpers";

interface IUseAutoFillCountsProps {
  isCompleted: boolean;
  selectedAnime: TMediaModifyFormValues["unity_info"];
  setValue: UseFormSetValue<TMediaModifyFormValues>;
}

export const useAutoFillCounts = ({
  setValue,
  isCompleted,
  selectedAnime,
}: IUseAutoFillCountsProps) => {
  useEffect(() => {
    const viewedCount = isCompleted ? 1 : 0;
    const episodesCount = selectedAnime?.episodes ? selectedAnime.episodes : 0;

    setValue("viewedCount", viewedCount);
    setValue("watchedEpisodes", episodesCount);
  }, [isCompleted, selectedAnime, setValue]);
};
