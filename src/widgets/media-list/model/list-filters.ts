import type { TMediaListFilters } from "@/entities/media";
import { EPISODE_RANGES, MEDIA_FORMATS } from "@/entities/media";
import { StorageKeys } from "@/shared/config";
import { createPersistedStore } from "./persisted-store";

const EMPTY_FILTERS: TMediaListFilters = {};

const strings = (value: unknown) =>
  Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : undefined;

const number = (value: unknown) =>
  typeof value === "number" && Number.isFinite(value) ? value : undefined;

/** Keeps only the stored fields that are still valid filter values. */
const parse = (stored: unknown): TMediaListFilters | null => {
  if (!stored || typeof stored !== "object") {
    return null;
  }
  const value = stored as Record<string, unknown>;

  return {
    genres: strings(value.genres),
    formats: strings(value.formats)?.flatMap((format) =>
      MEDIA_FORMATS.filter((item) => item === format)
    ),
    studios: strings(value.studios),
    countries: strings(value.countries),
    yearFrom: number(value.yearFrom),
    yearTo: number(value.yearTo),
    episodes: EPISODE_RANGES.find((range) => range === value.episodes),
    minScore: number(value.minScore),
    hideAdult: value.hideAdult === true || undefined,
  };
};

const { useValue, setValue } = createPersistedStore(
  StorageKeys.ListFilters,
  EMPTY_FILTERS,
  parse
);

/** Filters on AniList details; they persist and apply to every tab. */
export const useListFilters = useValue;

export const setListFilters = (filters: TMediaListFilters) =>
  setValue(
    Object.fromEntries(
      Object.entries(filters).filter(([, value]) =>
        Array.isArray(value) ? value.length > 0 : value !== undefined
      )
    )
  );

export const resetListFilters = () => setValue(EMPTY_FILTERS);

/** Number of filters in use; a year range counts as one. */
export const countActiveFilters = ({
  yearFrom,
  yearTo,
  ...rest
}: TMediaListFilters) =>
  Object.values(rest).filter((value) =>
    Array.isArray(value) ? value.length > 0 : value !== undefined
  ).length + (yearFrom !== undefined || yearTo !== undefined ? 1 : 0);
