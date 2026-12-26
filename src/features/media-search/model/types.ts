import type { IListItem } from "@/entities/media/model/convex/constants";

export interface UseMediaSearchReturn {
  debouncedValue: string;
  handleSelect: (item: IListItem) => void;
  isInitEmpty: boolean;
  isLoading: boolean;
  isResultsEmpty: boolean;
  isSearchOpen: boolean;
  onRecentSelect: (mediaId: string) => void;
  recent: IListItem[];
  results: IListItem[];
  searchValue: string;
  setIsSearchOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setSearchValue: (value: string) => void;
  showRecentItems: boolean;
  showResults: boolean;
}
