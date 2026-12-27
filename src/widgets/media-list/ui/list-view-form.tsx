"use client";

import type { LucideIcon } from "lucide-react";
import { Check, LayoutGrid, List, Rows3 } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { Switch } from "@/shared/ui/switch";
import {
  setGroupFranchises,
  useGroupFranchises,
} from "../model/group-franchises-setting";
import type { TListViewMode } from "../model/list-view-mode";
import { setListViewMode, useListViewMode } from "../model/list-view-mode";
import { PanelSection } from "./panel-section";

export const VIEW_MODES: {
  key: TListViewMode;
  label: string;
  hint: string;
  icon: LucideIcon;
}[] = [
  {
    key: "grid",
    label: "Плитка",
    hint: "Великі постери",
    icon: LayoutGrid,
  },
  {
    key: "list",
    label: "Список",
    hint: "Назва, статус, серії, оцінка",
    icon: List,
  },
  {
    key: "details",
    label: "Детальний список",
    hint: "Ще жанри, студія, рік і нотатки",
    icon: Rows3,
  },
];

const ListViewForm = () => {
  const viewMode = useListViewMode();
  const isGrouped = useGroupFranchises();

  return (
    <>
      <PanelSection title="Вигляд">
        <div className="flex flex-col gap-1">
          {VIEW_MODES.map(({ key, label, hint, icon: Icon }) => (
            <button
              aria-pressed={viewMode === key}
              className={cn(
                "text-muted-foreground flex cursor-pointer items-center gap-3 rounded-md px-2 py-1.5 text-left text-sm transition-colors hover:bg-white/5 hover:text-white",
                { "text-white": viewMode === key }
              )}
              key={key}
              onClick={() => setListViewMode(key)}
              type="button"
            >
              <Icon className="shrink-0" size={16} />
              <span className="flex min-w-0 flex-1 flex-col">
                {label}
                <span className="text-muted-foreground text-xs">{hint}</span>
              </span>
              {viewMode === key && <Check className="shrink-0" size={14} />}
            </button>
          ))}
        </div>
      </PanelSection>

      <PanelSection title="Франшизи">
        <label
          className="text-muted-foreground flex cursor-pointer items-center justify-between gap-3 rounded-md px-2 py-1.5 text-sm transition-colors hover:text-white"
          htmlFor="group-franchises"
        >
          Групувати сезони франшизи
          <Switch
            checked={isGrouped}
            id="group-franchises"
            onCheckedChange={setGroupFranchises}
          />
        </label>
      </PanelSection>
    </>
  );
};

export { ListViewForm };
