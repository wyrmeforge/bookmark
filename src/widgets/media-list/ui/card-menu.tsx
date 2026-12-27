import { EllipsisVertical, Heart, PencilIcon, Trash2Icon } from "lucide-react";
import { useState } from "react";
import type { IListItem, MediaCardMenuSlotProps } from "@/entities/media";
import { openEditMedia, useMediaActions } from "@/features/media-modify";
import { cn } from "@/shared/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/ui/dropdown-menu";
import { DeleteMediaDialog } from "./delete-media-item";
import { EpisodesStepper } from "./episodes-stepper";
import { RateMenuPicker } from "./rate-menu-picker";
import { StatusMenuGroup } from "./status-menu-group";

interface ICardMenuProps extends MediaCardMenuSlotProps {
  mediaItem: IListItem;
  /** "card" hangs from the poster's corner; "row" sits at the end of a list row. */
  variant?: "card" | "row";
}

const TRIGGER_CLASS = {
  card: "ml-auto flex h-8 w-8 shrink-0 items-center justify-center rounded-none rounded-bl-lg border border-t-0 border-r-0 border-white/10 bg-black/70 text-white transition-colors outline-none group-hover:bg-white group-hover:text-black focus-visible:ring-2 focus-visible:ring-white data-[state=open]:bg-white data-[state=open]:text-black md:h-9 md:w-9",
  row: "text-muted-foreground flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md transition-colors outline-none hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-white data-[state=open]:bg-white data-[state=open]:text-black",
} as const;

/**
 * The menu itself, mounted on the first click: a list holds hundreds of
 * cards, and a Radix menu, a delete dialog and a mutation hook in each made
 * every render, tab switch and page load slow.
 */
const CardMenu = (props: ICardMenuProps) => {
  const [isMounted, setIsMounted] = useState(false);
  const { mediaItem, isHovered, onOpenChange, variant = "card" } = props;

  if (isMounted) {
    return <MountedCardMenu {...props} />;
  }

  return (
    <button
      aria-haspopup="menu"
      aria-label={`Дії: ${mediaItem.name}`}
      className={cn(TRIGGER_CLASS[variant], {
        "bg-white text-black": isHovered && variant === "card",
      })}
      onClick={(e) => {
        e.stopPropagation();
        setIsMounted(true);
        onOpenChange(true);
      }}
      type="button"
    >
      <EllipsisVertical className="h-5 w-5" />
    </button>
  );
};

const MountedCardMenu = ({
  mediaItem,
  isHovered,
  onOpenChange,
  variant = "card",
}: ICardMenuProps) => {
  const {
    name,
    _id: id,
    isFavorite,
    rate,
    status,
    totalEpisodes,
    watchedEpisodes,
  } = mediaItem;
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  /** The dialog stays mounted once opened, so it can animate out. */
  const [hasDeleteOpened, setHasDeleteOpened] = useState(false);
  if (isDeleteOpen && !hasDeleteOpened) {
    setHasDeleteOpened(true);
  }

  const { toggleFavorite, changeStatus, setWatchedEpisodes, setRate } =
    useMediaActions(mediaItem);

  const hasEpisodes = !!totalEpisodes && totalEpisodes > 1;

  return (
    <>
      <DropdownMenu defaultOpen modal={false} onOpenChange={onOpenChange}>
        <DropdownMenuTrigger
          aria-label={`Дії: ${name}`}
          className={cn(TRIGGER_CLASS[variant], {
            "bg-white text-black": isHovered && variant === "card",
          })}
          onClick={(e) => e.stopPropagation()}
        >
          <EllipsisVertical className="h-5 w-5" />
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          className="w-64 rounded-lg p-1.5"
          collisionPadding={8}
          onClick={(e) => e.stopPropagation()}
        >
          <DropdownMenuLabel className="truncate pb-2" title={name}>
            {name}
          </DropdownMenuLabel>

          {hasEpisodes && (
            <>
              <DropdownMenuSeparator />
              <EpisodesStepper
                onChange={setWatchedEpisodes}
                totalEpisodes={totalEpisodes}
                watchedEpisodes={watchedEpisodes ?? 0}
              />
            </>
          )}

          <DropdownMenuSeparator />
          <RateMenuPicker onChange={setRate} rate={rate ?? 0} />

          <DropdownMenuSeparator />
          <StatusMenuGroup currentStatus={status} onChange={changeStatus} />

          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="cursor-pointer gap-2.5 py-2"
            onSelect={() => openEditMedia(id)}
          >
            <PencilIcon className="h-4 w-4" />
            Редагувати
          </DropdownMenuItem>
          <DropdownMenuItem
            className="cursor-pointer gap-2.5 py-2"
            onSelect={(e) => {
              e.preventDefault();
              toggleFavorite();
            }}
          >
            <Heart
              className={cn("h-4 w-4 transition-transform", {
                "scale-110 fill-red-500 stroke-red-500": isFavorite,
              })}
            />
            {isFavorite ? "В улюблених" : "Додати в улюблені"}
          </DropdownMenuItem>
          <DropdownMenuItem
            className="cursor-pointer gap-2.5 py-2 text-red-500 focus:bg-red-500/10 focus:text-red-500"
            onSelect={() => setIsDeleteOpen(true)}
          >
            <Trash2Icon className="h-4 w-4" />
            Видалити
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      {hasDeleteOpened && (
        <DeleteMediaDialog
          id={id}
          name={name}
          onOpenChange={setIsDeleteOpen}
          open={isDeleteOpen}
        />
      )}
    </>
  );
};

export { CardMenu };
