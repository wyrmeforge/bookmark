"use client";

import { Check } from "lucide-react";
import type { TMediaSortField, TSortDirection } from "@/entities/media";
import { cn } from "@/shared/lib/utils";
import { setCurrentSort, useCurrentSort } from "../model/current-sort";
import { PanelSection } from "./panel-section";

const FIELDS: {
  key: TMediaSortField;
  label: string;
  defaultDirection: TSortDirection;
  directions: Record<TSortDirection, string>;
}[] = [
  {
    key: "added",
    label: "Дата додавання",
    defaultDirection: "asc",
    directions: { desc: "Спочатку нові", asc: "Спочатку старі" },
  },
  {
    key: "name",
    label: "Назва",
    defaultDirection: "asc",
    directions: { asc: "А → Я", desc: "Я → А" },
  },
  {
    key: "rate",
    label: "Моя оцінка",
    defaultDirection: "desc",
    directions: { desc: "Спочатку високі", asc: "Спочатку низькі" },
  },
  {
    key: "score",
    label: "Оцінка AniList",
    defaultDirection: "desc",
    directions: { desc: "Спочатку високі", asc: "Спочатку низькі" },
  },
];

const DIRECTIONS: TSortDirection[] = ["desc", "asc"];

const ListSortForm = () => {
  const sort = useCurrentSort();
  const activeField = FIELDS.find(({ key }) => key === sort.field) ?? FIELDS[0];

  return (
    <PanelSection title="Сортувати за">
      <div className="flex flex-col gap-1">
        {FIELDS.map(({ key, label, defaultDirection }) => (
          <button
            className={cn(
              "text-muted-foreground flex cursor-pointer items-center justify-between rounded-md px-2 py-1.5 text-left text-sm transition-colors hover:bg-white/5 hover:text-white",
              { "text-white": sort.field === key }
            )}
            key={key}
            onClick={() =>
              setCurrentSort({ field: key, direction: defaultDirection })
            }
            type="button"
          >
            {label}
            {sort.field === key && <Check size={14} />}
          </button>
        ))}
      </div>

      <div className="mt-2 grid grid-cols-2 gap-1 rounded-md border border-gray-500 p-1">
        {DIRECTIONS.map((direction) => (
          <button
            className={cn(
              "text-muted-foreground cursor-pointer rounded px-2 py-1 text-xs whitespace-nowrap transition-colors hover:text-white",
              {
                "bg-white text-black hover:text-black":
                  sort.direction === direction,
              }
            )}
            key={direction}
            onClick={() => setCurrentSort({ ...sort, direction })}
            type="button"
          >
            {activeField.directions[direction]}
          </button>
        ))}
      </div>
    </PanelSection>
  );
};

export { ListSortForm };
