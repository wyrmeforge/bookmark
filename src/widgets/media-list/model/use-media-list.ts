import { api } from "@convex/api";
import { usePaginatedQuery } from "convex/react";
import type { TMediaFilter } from "@/entities/media";
import { useItemsPerPage } from "./use-items-per-page";

export const useMediaList = (filter: TMediaFilter) => {
  const initialNumItems = useItemsPerPage();

  const {
    results: list,
    loadMore,
    status,
  } = usePaginatedQuery(
    api.lists.getList,
    initialNumItems === 0 ? "skip" : { filter },
    { initialNumItems }
  );

  return {
    list,
    loadMore,
    isFirstLoading: status === "LoadingFirstPage",
    isLoadingMore: status === "LoadingMore",
    isEndOfPages: status === "Exhausted",
  };
};
