import type { ReactNode } from "react";
import type { IMediaStatusFilterItem, TMediaFilter } from "@/entities/media";

export interface FilterMenuItem {
  color: IMediaStatusFilterItem["color"];
  icon: ReactNode;
  key: TMediaFilter;
  /** Posters of the last titles added to the tab, newest first. */
  previews: string[];
  title: string;
  value: number;
}

export interface UseFiltersReturn {
  currentFilter: TMediaFilter;
  /** False until the counts arrive, so the first numbers don't animate. */
  isCountLoaded: boolean;
  menu: FilterMenuItem[];
  updateFilter: (newFilter: TMediaFilter) => void;
}
