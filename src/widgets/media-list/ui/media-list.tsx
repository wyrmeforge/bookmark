"use client";

import { useState } from "react";
import type { TMediaFilter } from "@/entities/media";
import { MediaCard } from "@/entities/media";
import { useInfiniteScroll } from "@/shared/lib/hooks";
import { Loader } from "@/shared/ui/loader";
import { Skeleton } from "@/shared/ui/skeleton";
import { useCurrentFilter } from "../model/current-filter";
import { useMediaList } from "../model/use-media-list";
import { CardMenu } from "./card-menu";
import { EmptyListPlaceholder } from "./empty-list-placeholder";

const PAGE_SIZE = 20;

const FilterPanel = ({
  filter,
  isActive,
}: {
  filter: TMediaFilter;
  isActive: boolean;
}) => {
  const { list, isFirstLoading, isLoadingMore, loadMore, isEndOfPages } =
    useMediaList(filter);

  const loadMoreFn = () => loadMore(PAGE_SIZE);

  const sentinelRef = useInfiniteScroll(
    loadMoreFn,
    isLoadingMore,
    isEndOfPages
  );

  if (!isActive) {
    return null;
  }

  if (isFirstLoading) {
    return <Loader variant="absolute" />;
  }

  if (!list.length) {
    return <EmptyListPlaceholder currentFilter={filter} />;
  }

  return (
    <div className="md:grid-cols-container grid grid-cols-2 flex-col justify-center gap-4 pt-16 pb-[100px] md:grid md:pt-0 md:pr-2 md:pb-4">
      {list.map((item, idx) => (
        <MediaCard
          itemIdx={idx}
          key={item._id}
          mediaData={item}
          renderMenu={(menuProps) => (
            <CardMenu mediaItem={item} {...menuProps} />
          )}
          showStatus={filter === "all"}
        />
      ))}
      {!isEndOfPages && (
        <div
          className="col-span-2 flex w-full items-center justify-center md:col-auto"
          ref={sentinelRef}
        >
          {isLoadingMore && <Skeleton className="h-full w-full" />}
        </div>
      )}
    </div>
  );
};

/**
 * Keeps one live subscription per filter the user has opened, so switching
 * back to a filter shows its list at once instead of loading it again.
 */
const MediaList = () => {
  const currentFilter = useCurrentFilter();
  const [visited, setVisited] = useState<TMediaFilter[]>([currentFilter]);

  if (!visited.includes(currentFilter)) {
    setVisited([...visited, currentFilter]);
  }

  return visited.map((filter) => (
    <FilterPanel
      filter={filter}
      isActive={filter === currentFilter}
      key={filter}
    />
  ));
};

export { MediaList };
