import type { ReactNode } from "react";
import type { TMediaFilter, TMediaId, TMediaStatus } from "@/entities/media";

export interface UseMediaActionsProps {
  isFavorite?: boolean;
  mediaItemId: TMediaId;
}

export interface UseMediaActionsReturn {
  changeStatus: (newStatus: TMediaStatus) => Promise<void>;
  toggleFavorite: () => Promise<void>;
}

interface FilterMenuItem {
  color: {
    bg: string;
    border: string;
    text: string;
  };
  icon: ReactNode;
  key: TMediaFilter;
  title: string;
  value: number;
}

export interface UseFiltersReturn {
  currentFilter: TMediaFilter;
  menu: FilterMenuItem[];
  updateFilter: (newFilter: TMediaFilter) => void;
}
