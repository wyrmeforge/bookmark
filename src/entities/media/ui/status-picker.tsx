import * as ToggleGroup from "@radix-ui/react-toggle-group";
import { cn } from "@/shared/lib/utils";
import { MEDIA_STATUS_OPTIONS } from "../config/statuses";
import type { TMediaStatus } from "../model/types";

interface StatusPickerProps {
  onChange: (status: TMediaStatus) => void;
  /** "md" for the edit form, "sm" for tighter places such as a side panel. */
  size?: "sm" | "md";
  value: TMediaStatus;
}

/** Status as a column of buttons: one click instead of open-then-pick. */
export const StatusPicker = ({
  onChange,
  size = "md",
  value,
}: StatusPickerProps) => (
  <ToggleGroup.Root
    aria-label="Статус"
    className={cn("flex flex-col", size === "sm" ? "gap-1" : "gap-1.5")}
    onValueChange={(next) => {
      const option = MEDIA_STATUS_OPTIONS.find(({ key }) => key === next);
      if (option) {
        onChange(option.key);
      }
    }}
    type="single"
    value={value}
  >
    {MEDIA_STATUS_OPTIONS.map(({ key, label, icon: Icon, color }) => (
      <ToggleGroup.Item
        className={cn(
          "focus-visible:ring-ring flex items-center gap-2.5 rounded-lg border px-3 text-sm backdrop-blur-sm transition-all focus-visible:ring-2 focus-visible:outline-hidden",
          size === "sm" ? "h-8" : "h-9",
          value === key
            ? color.glass
            : [
                color.hoverBorder,
                "border-border/60 text-muted-foreground hover:text-foreground bg-white/[0.02] hover:bg-white/[0.05]",
              ]
        )}
        key={key}
        value={key}
      >
        <Icon
          className={cn("shrink-0", { [color.icon]: value !== key })}
          size={16}
        />
        <span className="truncate">{label}</span>
      </ToggleGroup.Item>
    ))}
  </ToggleGroup.Root>
);
