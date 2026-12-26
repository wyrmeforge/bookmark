import { FilterIcon } from "lucide-react";
import type {
  IListItem,
  TMediaId,
} from "@/entities/media/model/convex/constants";
import { MEDIA_STATUS_OPTIONS } from "@/shared/config/media-filters";
import { cn } from "@/shared/lib/utils";
import {
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from "@/shared/ui/dropdown-menu";
import { useMediaActions } from "../../model/use-media-actions";

interface IStatusSubMenuProps {
  currentStatus: IListItem["status"];
  mediaItemId: TMediaId;
}

const StatusSubMenu = ({ mediaItemId, currentStatus }: IStatusSubMenuProps) => {
  const { changeStatus } = useMediaActions({ mediaItemId });

  return (
    <DropdownMenuSub>
      <DropdownMenuSubTrigger>
        <FilterIcon className="mr-2 h-4 w-4" />
        Змінити статус на
      </DropdownMenuSubTrigger>
      <DropdownMenuPortal>
        <DropdownMenuSubContent className="px-2">
          {MEDIA_STATUS_OPTIONS.map(({ label, key, icon: Icon }) => (
            <DropdownMenuItem
              className={cn("flex gap-3 hover:cursor-pointer", {
                "bg-gray-700": key === currentStatus,
              })}
              key={key}
              onClick={() => changeStatus(key)}
            >
              <Icon size={16} />
              <span>{label}</span>
            </DropdownMenuItem>
          ))}
        </DropdownMenuSubContent>
      </DropdownMenuPortal>
    </DropdownMenuSub>
  );
};

export { StatusSubMenu };
