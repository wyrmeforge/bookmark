import type { ReactNode } from "react";
import type { TMediaFilter } from "@/entities/media/model/convex/constants";

interface MenuItem {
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
  menu: MenuItem[];
  updateFilter: (newFilter: TMediaFilter) => void;
}
