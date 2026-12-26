import type { IListItem } from "@/entities/media/model/convex/constants";

/** What the search keeps about a recently opened item: enough to show it. */
export type RecentItem = Pick<IListItem, "_id" | "name" | "image">;

export interface UseMediaSearchReturn {
  isInitEmpty: boolean;
  isLoading: boolean;
  isResultsEmpty: boolean;
  isSearchOpen: boolean;
  openCreateFromSearch: () => void;
  openItem: (item: RecentItem) => void;
  recent: RecentItem[];
  results: IListItem[];
  searchValue: string;
  setIsSearchOpen: (open: boolean) => void;
  setSearchValue: (value: string) => void;
  showRecentItems: boolean;
  showResults: boolean;
}
