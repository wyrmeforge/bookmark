import { api } from "@convex/api";
import { useQuery } from "convex/react";
import { useMemo } from "react";
import { MEDIA_STATUS_FILTERS } from "@/entities/media";
import { setCurrentFilter, useCurrentFilter } from "./current-filter";
import type { UseFiltersReturn } from "./types";

export const useFilters = (): UseFiltersReturn => {
  const currentFilter = useCurrentFilter();
  const moduleList = useQuery(api.lists.getListModulesCount);

  const menu = useMemo(
    () =>
      MEDIA_STATUS_FILTERS.map(({ key, label, icon: Icon, color }) => ({
        key,
        title: label,
        icon: <Icon size={16} />,
        color,
        value: moduleList?.[key] ?? 0,
      })),
    [moduleList]
  );

  return { menu, currentFilter, updateFilter: setCurrentFilter };
};
