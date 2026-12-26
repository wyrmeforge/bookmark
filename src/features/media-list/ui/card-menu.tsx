import { Heart, HeartCrack, MenuIcon, PenIcon } from "lucide-react";
import type { IListItem } from "@/entities/media/model/convex/constants";
import { useAppState } from "@/shared/lib/app-state-provider";
import { cn } from "@/shared/lib/utils";
import { Badge } from "@/shared/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/ui/dropdown-menu";
import { DeleteMedia } from "@/widgets/media/delete/delete-media";
import { useMediaActions } from "../model/use-media-actions";
import { StatusSubMenu } from "./components/status-sub-menu";

interface ICardMenuProps {
  handleOpen: (isOpen: boolean) => void;
  isHovered: boolean;
  mediaItem: IListItem;
}

const CardMenu = ({ mediaItem, isHovered, handleOpen }: ICardMenuProps) => {
  const { name, _id: id, isFavorite, status } = mediaItem;

  const { toggleFavorite } = useMediaActions({ mediaItemId: id, isFavorite });
  const { openEdit } = useAppState();

  const handleToggleFavorite = (e: Event) => {
    e.preventDefault();
    toggleFavorite();
  };

  return (
    <DropdownMenu modal={false} onOpenChange={handleOpen}>
      <DropdownMenuTrigger
        aria-label="Toggle media card menu"
        className="ml-auto h-[36px]"
        onClick={(e) => {
          e.stopPropagation();
        }}
        tabIndex={0}
      >
        <Badge
          className={cn(
            "rounded-none rounded-bl-lg bg-white/20 group-hover:bg-white",
            {
              "bg-white": isHovered,
            }
          )}
          variant="default"
        >
          <MenuIcon className="h-4 w-4 md:h-6 md:w-6" color="black" />
        </Badge>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="mt-2 w-64 rounded-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <DropdownMenuLabel className="truncate">{name}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className="cursor-pointer"
          onSelect={() => openEdit(id)}
        >
          <PenIcon className="mr-2 h-4 w-4" />
          Редагувати
        </DropdownMenuItem>
        <DropdownMenuItem
          className="cursor-pointer"
          onSelect={handleToggleFavorite}
        >
          {isFavorite ? (
            <HeartCrack className="hover:animate-jump-out mr-2 h-4 w-4" />
          ) : (
            <Heart className="animate-jump-out mr-2 h-4 w-4" />
          )}
          <span>{isFavorite ? "Видалити з" : "Додати до"} улюблених</span>
        </DropdownMenuItem>
        <StatusSubMenu currentStatus={status} mediaItemId={id} />
        <DeleteMedia id={id} />
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export { CardMenu };
