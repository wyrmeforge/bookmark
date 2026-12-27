import { api } from "@convex/api";
import { usePaginatedQuery } from "convex-helpers/react";
import { useState } from "react";
import type { TMediaFilter } from "@/entities/media";
import { useCurrentSort } from "./current-sort";
import { useGroupFranchises } from "./group-franchises-setting";
import { useListFilters } from "./list-filters";
import { useItemsPerPage } from "./use-items-per-page";

export const useMediaList = (filter: TMediaFilter) => {
  const initialNumItems = useItemsPerPage();
  const sort = useCurrentSort();
  const filters = useListFilters();
  const group = useGroupFranchises();

  const { results, loadMore, status } = usePaginatedQuery(
    api.lists.getList,
    initialNumItems === 0 ? "skip" : { filter, sort, filters, group },
    // the convex-helpers hook rejects 0 even while skipped, before the page size is measured
    { initialNumItems: Math.max(initialNumItems, 1) }
  );

  const isLoadingFirstPage = status === "LoadingFirstPage";

  /**
   * The last list that finished loading. A new sort or filter restarts the
   * query with no results; showing this list meanwhile keeps the cards
   * mounted, so React only moves them instead of building them all again.
   */
  const [lastLoaded, setLastLoaded] = useState<typeof results | null>(null);
  if (!isLoadingFirstPage && lastLoaded !== results) {
    setLastLoaded(results);
  }

  const isRefreshing = isLoadingFirstPage && lastLoaded !== null;

  return {
    list: isRefreshing ? lastLoaded : results,
    loadMore,
    isFirstLoading: isLoadingFirstPage && lastLoaded === null,
    /** A new sort or filter is loading; the list is the previous one. */
    isRefreshing,
    isLoadingMore: status === "LoadingMore",
    isEndOfPages: status === "Exhausted",
  };
};
