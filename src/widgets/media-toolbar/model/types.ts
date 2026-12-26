import type { ReactNode } from "react";
import type { TMediaStatus } from "@/entities/media/model/convex/constants";

interface MenuItem {
  color: {
    bg: string;
    border: string;
    text: string;
  };
  icon: ReactNode;
  key: TMediaStatus;
  title: string;
  value: number;
}

export interface UseFiltersReturn {
  currentFilter: TMediaStatus;
  menu: MenuItem[];
  updateFilter: (newFilter: TMediaStatus) => void;
}
