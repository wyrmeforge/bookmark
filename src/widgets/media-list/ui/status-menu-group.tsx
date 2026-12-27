import { CheckIcon } from "lucide-react";
import type { TMediaStatus } from "@/entities/media";
import { isListStatus, MEDIA_STATUS_OPTIONS } from "@/entities/media";
import { cn } from "@/shared/lib/utils";
import {
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
} from "@/shared/ui/dropdown-menu";

interface IStatusMenuGroupProps {
  currentStatus: TMediaStatus;
  onChange: (status: TMediaStatus) => void;
}

/** All statuses at once, the current one marked, so a change is one tap. */
const StatusMenuGroup = ({
  currentStatus,
  onChange,
}: IStatusMenuGroupProps) => (
  <DropdownMenuGroup>
    <DropdownMenuLabel className="text-muted-foreground px-2 pt-1 pb-1 text-xs font-medium">
      Статус
    </DropdownMenuLabel>
    {MEDIA_STATUS_OPTIONS.map(({ label, key, icon: Icon, color }) => {
      const isCurrent = key === currentStatus;

      return (
        <DropdownMenuItem
          aria-checked={isCurrent}
          className={cn("cursor-pointer gap-2.5 py-2", {
            "bg-accent/60 font-medium": isCurrent,
          })}
          key={key}
          onSelect={(e) => {
            e.preventDefault();
            if (!isCurrent && isListStatus(key)) {
              onChange(key);
            }
          }}
          role="menuitemradio"
        >
          <Icon className={cn("h-4 w-4 shrink-0", color.icon)} />
          <span>{label}</span>
          {isCurrent && <CheckIcon className="ml-auto h-4 w-4 opacity-70" />}
        </DropdownMenuItem>
      );
    })}
  </DropdownMenuGroup>
);

export { StatusMenuGroup };
