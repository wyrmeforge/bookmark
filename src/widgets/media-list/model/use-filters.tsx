import { api } from "@convex/api";
import { useQuery } from "convex/react";
import { useMemo, useState } from "react";
import { MEDIA_STATUS_FILTERS } from "@/entities/media";
import { setCurrentFilter, useCurrentFilter } from "./current-filter";
import { useListFilters } from "./list-filters";
import type { UseFiltersReturn } from "./types";

const NO_PREVIEWS: string[] = [];

/**
 * The last value a query returned. New filters restart the query with no
 * result; keeping the old one meanwhile stops the tabs from blinking.
 */
const useLastLoaded = <T,>(value: T | undefined) => {
  const [last, setLast] = useState(value);
  if (value !== undefined && value !== last) {
    setLast(value);
  }
  return value ?? last;
};

export const useFilters = (): UseFiltersReturn => {
  const currentFilter = useCurrentFilter();
  const filters = useListFilters();
  const moduleList = useLastLoaded(
    useQuery(api.lists.getListModulesCount, { filters })
  );
  const previews = useLastLoaded(
    useQuery(api.lists.getListPreviews, { filters })
  );

  const menu = useMemo(
    () =>
      MEDIA_STATUS_FILTERS.map(({ key, label, icon: Icon, color }) => ({
        key,
        title: label,
        icon: <Icon size={16} />,
        color,
        value: moduleList?.[key] ?? 0,
        previews: previews?.[key] ?? NO_PREVIEWS,
      })),
    [moduleList, previews]
  );

  return {
    menu,
    currentFilter,
    updateFilter: setCurrentFilter,
    isCountLoaded: moduleList !== undefined,
  };
};
