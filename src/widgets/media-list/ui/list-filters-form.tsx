"use client";

import { api } from "@convex/api";
import { useQuery } from "convex/react";
import { SearchIcon, XIcon } from "lucide-react";
import { useEffect, useState } from "react";
import type { TMediaFormat, TMediaListFilters } from "@/entities/media";
import {
  EPISODE_RANGE_LABELS,
  EPISODE_RANGES,
  getCountryLabel,
  getGenreLabel,
  MEDIA_FORMAT_LABELS,
} from "@/entities/media";
import { Input } from "@/shared/ui/input";
import { Switch } from "@/shared/ui/switch";
import {
  countActiveFilters,
  resetListFilters,
  setListFilters,
  useListFilters,
} from "../model/list-filters";
import { Chip, PanelSection } from "./panel-section";

const SCORE_STEPS = [60, 70, 80] as const;
const STUDIOS_SHOWN = 10;

const toggle = <T,>(values: T[] | undefined, value: T) =>
  values?.includes(value)
    ? values.filter((item) => item !== value)
    : [...(values ?? []), value];

const selectClassName =
  "h-8 flex-1 cursor-pointer rounded-md border border-gray-500 bg-background px-2 text-sm outline-none focus-visible:border-white";

const NAME_DEBOUNCE_MS = 300;

/**
 * Filters by part of the title. Typing is applied after a pause; a reset of
 * the filters clears the field.
 */
const NameSearch = () => {
  const filters = useListFilters();
  const [value, setValue] = useState(filters.name ?? "");
  const [applied, setApplied] = useState(filters.name);

  if (filters.name !== applied) {
    setApplied(filters.name);
    setValue(filters.name ?? "");
  }

  useEffect(() => {
    const name = value.trim() || undefined;
    if (name === filters.name) {
      return;
    }
    const timer = setTimeout(() => {
      setApplied(name);
      setListFilters({ ...filters, name });
    }, NAME_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [value, filters]);

  return (
    <Input
      aria-label="Пошук за назвою"
      className="h-8 pr-8 text-sm"
      endAdornment={
        value && (
          <button
            aria-label="Очистити пошук"
            className="text-muted-foreground cursor-pointer hover:text-white"
            onClick={() => setValue("")}
            type="button"
          >
            <XIcon size={14} />
          </button>
        )
      }
      onChange={(event) => setValue(event.target.value)}
      placeholder="Назва"
      startAdornment={
        <SearchIcon className="text-muted-foreground" size={14} />
      }
      value={value}
    />
  );
};

const ListFiltersForm = () => {
  const filters = useListFilters();
  const facets = useQuery(api.lists.getListFacets);
  const [showAllStudios, setShowAllStudios] = useState(false);

  const update = (patch: Partial<TMediaListFilters>) =>
    setListFilters({ ...filters, ...patch });

  if (!facets) {
    return null;
  }

  const { years: yearBounds } = facets;
  const years = yearBounds
    ? Array.from(
        { length: yearBounds.max - yearBounds.min + 1 },
        (_, idx) => yearBounds.max - idx
      )
    : [];
  const studios = showAllStudios
    ? facets.studios
    : facets.studios.slice(0, STUDIOS_SHOWN);

  return (
    <>
      <div className="flex items-center justify-between border-t border-gray-500 pt-4">
        <span className="text-sm text-white">Фільтри</span>
        {countActiveFilters(filters) > 0 && (
          <button
            className="text-muted-foreground cursor-pointer text-xs underline-offset-4 hover:text-white hover:underline"
            onClick={resetListFilters}
            type="button"
          >
            Скинути
          </button>
        )}
      </div>

      <NameSearch />

      {facets.genres.length > 0 && (
        <PanelSection title="Жанри">
          <div className="flex flex-wrap gap-1.5">
            {facets.genres.map(({ value }) => (
              <Chip
                isActive={Boolean(filters.genres?.includes(value))}
                key={value}
                onClick={() =>
                  update({ genres: toggle(filters.genres, value) })
                }
              >
                {getGenreLabel(value)}
              </Chip>
            ))}
          </div>
        </PanelSection>
      )}

      {years.length > 0 && (
        <PanelSection title="Рік">
          <div className="flex items-center gap-2">
            <select
              aria-label="Рік від"
              className={selectClassName}
              onChange={(event) =>
                update({
                  yearFrom: event.target.value
                    ? Number(event.target.value)
                    : undefined,
                })
              }
              value={filters.yearFrom ?? ""}
            >
              <option value="">від</option>
              {years.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
            <span className="text-muted-foreground">—</span>
            <select
              aria-label="Рік до"
              className={selectClassName}
              onChange={(event) =>
                update({
                  yearTo: event.target.value
                    ? Number(event.target.value)
                    : undefined,
                })
              }
              value={filters.yearTo ?? ""}
            >
              <option value="">до</option>
              {years.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </div>
        </PanelSection>
      )}

      {facets.formats.length > 0 && (
        <PanelSection title="Формат">
          <div className="flex flex-wrap gap-1.5">
            {facets.formats.map(({ value }) => {
              const format = value as TMediaFormat;
              return (
                <Chip
                  isActive={Boolean(filters.formats?.includes(format))}
                  key={format}
                  onClick={() =>
                    update({ formats: toggle(filters.formats, format) })
                  }
                >
                  {MEDIA_FORMAT_LABELS[format] ?? format}
                </Chip>
              );
            })}
          </div>
        </PanelSection>
      )}

      {facets.studios.length > 0 && (
        <PanelSection
          action={
            facets.studios.length > STUDIOS_SHOWN && (
              <button
                className="text-muted-foreground cursor-pointer text-xs hover:text-white"
                onClick={() => setShowAllStudios((shown) => !shown)}
                type="button"
              >
                {showAllStudios
                  ? "Менше"
                  : `Ще ${facets.studios.length - STUDIOS_SHOWN}`}
              </button>
            )
          }
          title="Студія"
        >
          <div className="flex flex-wrap gap-1.5">
            {studios.map(({ value }) => (
              <Chip
                isActive={Boolean(filters.studios?.includes(value))}
                key={value}
                onClick={() =>
                  update({ studios: toggle(filters.studios, value) })
                }
              >
                {value}
              </Chip>
            ))}
          </div>
        </PanelSection>
      )}

      {facets.countries.length > 1 && (
        <PanelSection title="Країна">
          <div className="flex flex-wrap gap-1.5">
            {facets.countries.map(({ value }) => (
              <Chip
                isActive={Boolean(filters.countries?.includes(value))}
                key={value}
                onClick={() =>
                  update({ countries: toggle(filters.countries, value) })
                }
              >
                {getCountryLabel(value)}
              </Chip>
            ))}
          </div>
        </PanelSection>
      )}

      <PanelSection title="Кількість серій">
        <div className="flex flex-wrap gap-1.5">
          {EPISODE_RANGES.map((range) => (
            <Chip
              isActive={filters.episodes === range}
              key={range}
              onClick={() =>
                update({
                  episodes: filters.episodes === range ? undefined : range,
                })
              }
            >
              {EPISODE_RANGE_LABELS[range]}
            </Chip>
          ))}
        </div>
      </PanelSection>

      <PanelSection title="Оцінка AniList">
        <div className="flex flex-wrap gap-1.5">
          {SCORE_STEPS.map((score) => (
            <Chip
              isActive={filters.minScore === score}
              key={score}
              onClick={() =>
                update({
                  minScore: filters.minScore === score ? undefined : score,
                })
              }
            >
              {score}+
            </Chip>
          ))}
        </div>
      </PanelSection>

      {facets.hasAdult && (
        <div className="flex items-center justify-between text-sm">
          <label className="cursor-pointer" htmlFor="media-list-hide-adult">
            Приховати 18+
          </label>
          <Switch
            checked={Boolean(filters.hideAdult)}
            id="media-list-hide-adult"
            onCheckedChange={(checked) =>
              update({ hideAdult: checked || undefined })
            }
          />
        </div>
      )}
    </>
  );
};

export { ListFiltersForm };
