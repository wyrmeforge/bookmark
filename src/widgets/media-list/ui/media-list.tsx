"use client";

import type { ReactNode } from "react";
import { Activity, memo, useCallback, useDeferredValue, useMemo } from "react";
import type { IListItem, TMediaFilter } from "@/entities/media";
import {
  EAGER_POSTERS,
  LIST_FILTERS,
  MediaCard,
  MediaRow,
} from "@/entities/media";
import { useInfiniteScroll } from "@/shared/lib/hooks";
import { cn } from "@/shared/lib/utils";
import { Loader } from "@/shared/ui/loader";
import { Skeleton } from "@/shared/ui/skeleton";
import { useCurrentFilter } from "../model/current-filter";
import type { TListEntry } from "../model/group-franchises";
import { toListEntries } from "../model/group-franchises";
import {
  countActiveFilters,
  resetListFilters,
  useListFilters,
} from "../model/list-filters";
import { useListViewMode } from "../model/list-view-mode";
import { useMediaList } from "../model/use-media-list";
import { useUrlFilters } from "../model/use-url-filters";
import { CardMenu } from "./card-menu";
import { EmptyListPlaceholder } from "./empty-list-placeholder";
import { FranchiseEntry } from "./franchise-entry";
import { FranchiseRows } from "./franchise-rows";

const PAGE_SIZE = 20;

/** Loads the next page when it scrolls into view. */
const ListSentinel = ({
  className,
  isEndOfPages,
  isLoadingMore,
  sentinelRef,
}: {
  className: string;
  isEndOfPages: boolean;
  isLoadingMore: boolean;
  sentinelRef: ReturnType<typeof useInfiniteScroll>;
}) =>
  isEndOfPages ? null : (
    <div
      className={cn("flex w-full items-center justify-center", className)}
      ref={sentinelRef}
    >
      {isLoadingMore && <Skeleton className="h-full w-full" />}
    </div>
  );

interface ListItemProps {
  extraBadge?: ReactNode;
  /** Only the title opens the page: a click on the card spreads a franchise. */
  isFolded?: boolean;
  item: IListItem;
  itemIdx: number;
  showStatus: boolean;
}

/**
 * Memoised, so a new page, a loading flag or a change to one title renders
 * only the cards it touches, not the whole list.
 */
const ListCard = memo(
  ({ extraBadge, isFolded, item, itemIdx, showStatus }: ListItemProps) => (
    <MediaCard
      extraBadge={extraBadge}
      itemIdx={itemIdx}
      linkArea={isFolded ? "title" : "card"}
      mediaData={item}
      renderMenu={(menuProps) => <CardMenu mediaItem={item} {...menuProps} />}
      showStatus={showStatus}
    />
  )
);

const ListRow = memo(
  ({
    extraBadge,
    item,
    itemIdx,
    showStatus,
    variant,
  }: ListItemProps & { variant: "list" | "details" }) => (
    <MediaRow
      extraBadge={extraBadge}
      itemIdx={itemIdx}
      mediaData={item}
      renderMenu={(menuProps) => (
        <CardMenu mediaItem={item} variant="row" {...menuProps} />
      )}
      showStatus={showStatus}
      variant={variant}
    />
  )
);

/** Titles shown in a franchise spread or unfolded under it: never priority. */
const NO_PRIORITY = Number.POSITIVE_INFINITY;

type TFilterViewProps = ReturnType<typeof useMediaList> & {
  filter: TMediaFilter;
  isActive: boolean;
};

const FilterView = ({
  filter,
  isActive,
  list,
  isFirstLoading,
  isRefreshing,
  isLoadingMore,
  loadMore,
  isEndOfPages,
}: TFilterViewProps) => {
  const filters = useListFilters();
  const viewMode = useListViewMode();
  const entries = useMemo<TListEntry[]>(() => toListEntries(list), [list]);

  const showStatus = filter === "all";
  /**
   * A hidden tab's posters wait their turn instead of loading first. Only the
   * top places change, so switching tabs rerenders just those cards.
   */
  const placeOf = (idx: number) =>
    isActive || idx >= EAGER_POSTERS ? idx : NO_PRIORITY;
  const rowVariant = viewMode === "grid" ? "list" : viewMode;

  // Stable, so the memoised cards and franchise entries are not rerendered.
  const renderCard = useCallback(
    (
      item: IListItem,
      extraBadge?: ReactNode,
      itemIdx = NO_PRIORITY,
      isFolded = false
    ) => (
      <ListCard
        extraBadge={extraBadge}
        isFolded={isFolded}
        item={item}
        itemIdx={itemIdx}
        key={item._id}
        showStatus={showStatus}
      />
    ),
    [showStatus]
  );
  const renderRow = useCallback(
    (item: IListItem, extraBadge?: ReactNode, itemIdx = NO_PRIORITY) => (
      <ListRow
        extraBadge={extraBadge}
        item={item}
        itemIdx={itemIdx}
        key={item._id}
        showStatus={showStatus}
        variant={rowVariant}
      />
    ),
    [showStatus, rowVariant]
  );

  // Stable, so the observer is not recreated on every render.
  const loadMoreFn = useCallback(() => loadMore(PAGE_SIZE), [loadMore]);

  const sentinelRef = useInfiniteScroll(
    loadMoreFn,
    isLoadingMore,
    isEndOfPages
  );

  if (isFirstLoading) {
    return <Loader variant="absolute" />;
  }

  if (!list.length && isEndOfPages && countActiveFilters(filters) > 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 pt-16 pb-[100px] text-center md:py-16">
        <p className="text-lg text-white">Нічого не знайдено</p>
        <p className="text-muted-foreground text-sm">
          Жоден тайтл у цьому списку не підходить під фільтри.
        </p>
        <button
          className="cursor-pointer rounded-md border border-gray-500 px-3 py-1.5 text-sm transition-colors hover:border-white"
          onClick={resetListFilters}
          type="button"
        >
          Скинути фільтри
        </button>
      </div>
    );
  }

  if (!list.length && isEndOfPages) {
    return <EmptyListPlaceholder currentFilter={filter} />;
  }

  if (viewMode !== "grid") {
    return (
      <div
        aria-busy={isRefreshing}
        className={cn(
          "flex flex-col pt-16 pb-[100px] transition-opacity md:p-4",
          isRefreshing && "opacity-60"
        )}
      >
        {entries.map((entry, idx) =>
          entry.kind === "single" ? (
            renderRow(entry.item, undefined, placeOf(idx))
          ) : (
            <FranchiseRows
              itemIdx={placeOf(idx)}
              items={entry.items}
              key={`franchise-${entry.lead._id}`}
              lead={entry.lead}
              renderRow={renderRow}
            />
          )
        )}
        <ListSentinel
          className={viewMode === "details" ? "h-28" : "h-16"}
          isEndOfPages={isEndOfPages}
          isLoadingMore={isLoadingMore}
          sentinelRef={sentinelRef}
        />
      </div>
    );
  }

  return (
    <div
      aria-busy={isRefreshing}
      className={cn(
        "md:grid-cols-container grid grid-cols-2 flex-col justify-center gap-4 pt-16 pb-[100px] transition-opacity md:grid md:justify-start md:p-4",
        isRefreshing && "opacity-60"
      )}
    >
      {entries.map((entry, idx) =>
        entry.kind === "single" ? (
          renderCard(entry.item, undefined, placeOf(idx))
        ) : (
          <FranchiseEntry
            itemIdx={placeOf(idx)}
            items={entry.items}
            key={`franchise-${entry.lead._id}`}
            lead={entry.lead}
            renderCard={renderCard}
          />
        )
      )}
      <ListSentinel
        className="col-span-2 md:col-auto"
        isEndOfPages={isEndOfPages}
        isLoadingMore={isLoadingMore}
        sentinelRef={sentinelRef}
      />
    </div>
  );
};

/**
 * The query lives outside the Activity, so it stays subscribed while the tab
 * is hidden; the cards inside it stay mounted and only get display: none.
 */
const FilterPanel = ({
  filter,
  isActive,
}: {
  filter: TMediaFilter;
  isActive: boolean;
}) => {
  const data = useMediaList(filter);

  return (
    <Activity mode={isActive ? "visible" : "hidden"}>
      <FilterView filter={filter} isActive={isActive} {...data} />
    </Activity>
  );
};

/**
 * Keeps one live subscription per tab from the start: the hidden tabs load
 * their first page and build their cards in the background, so opening any
 * tab shows its list at once instead of waiting for the server.
 */
const MediaList = () => {
  useUrlFilters();
  // The tab switches at once; the heavy list renders after it, interruptibly.
  const currentFilter = useDeferredValue(useCurrentFilter());

  return LIST_FILTERS.map((filter) => (
    <FilterPanel
      filter={filter}
      isActive={filter === currentFilter}
      key={filter}
    />
  ));
};

export { MediaList };
