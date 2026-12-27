"use client";

import { api } from "@convex/api";
import { useMutation } from "convex/react";
import {
  ChevronDown,
  ExternalLink,
  Heart,
  Pencil,
  PlusIcon,
  Star,
  Trash2,
} from "lucide-react";
import type { ReactNode } from "react";
import { useState } from "react";
import { toast } from "sonner";
import type { IListItem } from "@/entities/media";
import { getFilterLabel, RateBar, StatusPicker } from "@/entities/media";
import {
  openCreateMedia,
  openEditMedia,
  useMediaActions,
} from "@/features/media-modify";
import { formatDate } from "@/shared/lib/format-date";
import { cn } from "@/shared/lib/utils";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/shared/ui/alert-dialog";
import { Button } from "@/shared/ui/button";
import { NumberInput } from "@/shared/ui/number-input";
import { Skeleton } from "@/shared/ui/skeleton";
import type { IAnimeDetails } from "../api/use-anime-details";

const PANEL_CLASS =
  "flex flex-col gap-4 rounded-xl border border-white/10 bg-black/40 p-4";

const LABEL_CLASS =
  "text-muted-foreground text-xs font-medium tracking-wide uppercase";

const ICON_BUTTON_CLASS =
  "hover:bg-muted flex size-8 cursor-pointer items-center justify-center rounded-full transition-colors focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-hidden";

/** The site's name for a link, or the link itself when it is not a valid URL. */
const getHostname = (link: string) => {
  try {
    return new URL(link).hostname;
  } catch {
    return link;
  }
};

/**
 * A value the user edits here that the server also sends back: it shows the
 * edit at once and takes the server's value whenever that changes.
 */
const useLocalValue = <T,>(serverValue: T) => {
  const [value, setValue] = useState(serverValue);
  const [prevServerValue, setPrevServerValue] = useState(serverValue);

  if (serverValue !== prevServerValue) {
    setPrevServerValue(serverValue);
    setValue(serverValue);
  }

  return [value, setValue] as const;
};

/** Runs a save and tells the user only when it fails. */
const save = async (action: () => Promise<void>) => {
  try {
    await action();
  } catch {
    toast.error("Не вдалося зберегти", {
      description: "Спробуйте ще раз.",
    });
  }
};

const Field = ({ children, label }: { children: ReactNode; label: string }) => (
  // biome-ignore lint/a11y/noLabelWithoutControl: the control is the child
  <label className="flex flex-col gap-1.5">
    <span className={LABEL_CLASS}>{label}</span>
    {children}
  </label>
);

const ProgressBar = ({
  total,
  watched,
}: {
  total: number;
  watched: number;
}) => (
  <div className="h-1 overflow-hidden rounded-full bg-white/10">
    <div
      className="bg-primary h-full rounded-full transition-all duration-300"
      style={{ width: `${Math.min(100, (watched / total) * 100)}%` }}
    />
  </div>
);

interface DeleteEntryDialogProps {
  item: IListItem;
  onOpenChange: (open: boolean) => void;
  open: boolean;
}

/** Asks before the entry goes: deleting it cannot be undone. */
const DeleteEntryDialog = ({
  item,
  onOpenChange,
  open,
}: DeleteEntryDialogProps) => {
  const deleteListItem = useMutation(api.lists.deleteListItem);

  const remove = async () => {
    try {
      await deleteListItem({ id: item._id });
      toast.success("Видалено зі списку");
    } catch {
      toast.error("Не вдалося видалити", { description: "Спробуйте ще раз." });
    }
  };

  return (
    <AlertDialog onOpenChange={onOpenChange} open={open}>
      <AlertDialogContent className="w-[90%] rounded-md md:w-full">
        <AlertDialogHeader>
          <AlertDialogTitle>Видалити «{item.name}»?</AlertDialogTitle>
          <AlertDialogDescription>
            Цю дію неможливо скасувати: статус, оцінку й серії буде видалено.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Скасувати</AlertDialogCancel>
          <AlertDialogAction onClick={remove}>Видалити</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

interface EditorProps {
  anime: IAnimeDetails;
  item: IListItem;
}

/**
 * The user's entry: status, rate, episodes and favourite, saved at once.
 * On phones it folds to one line with the main facts and «+1 серія».
 */
const MyEntryEditor = ({ anime, item }: EditorProps) => {
  const { changeStatus, setRate, setWatchedEpisodes, toggleFavorite } =
    useMediaActions(item);
  const [status, setStatus] = useLocalValue(item.status);
  const [rate, setRateValue] = useLocalValue(item.rate);
  const [isFavorite, setIsFavorite] = useLocalValue(Boolean(item.isFavorite));
  const [episodes, setEpisodes] = useLocalValue(item.watchedEpisodes ?? 0);
  const [isOpen, setIsOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const totalEpisodes = item.totalEpisodes ?? anime.episodes;
  const canAddEpisode = totalEpisodes === undefined || episodes < totalEpisodes;

  const updateStatus = (next: typeof status) => {
    setStatus(next);
    save(() => changeStatus(next));
  };

  const updateEpisodes = (value: number) => {
    const next = Math.min(
      Math.max(0, value),
      totalEpisodes ?? Number.POSITIVE_INFINITY
    );
    if (next === episodes) {
      return;
    }
    setEpisodes(next);
    save(() => setWatchedEpisodes(next));

    if (next === totalEpisodes && status !== "completed") {
      toast("Усі серії переглянуто", {
        action: {
          label: "Позначити переглянутим",
          onClick: () => updateStatus("completed"),
        },
      });
    }
  };

  const episodesLabel = totalEpisodes
    ? `${episodes} / ${totalEpisodes}`
    : String(episodes);

  return (
    <section aria-label="Мій запис" className={PANEL_CLASS}>
      <header className="flex items-center justify-between gap-1">
        <h2 className="mr-auto text-base font-semibold">Мій запис</h2>
        <button
          aria-label={isFavorite ? "Прибрати з улюблених" : "Додати в улюблені"}
          aria-pressed={isFavorite}
          className={ICON_BUTTON_CLASS}
          onClick={() => {
            setIsFavorite(!isFavorite);
            save(toggleFavorite);
          }}
          title={isFavorite ? "В улюблених" : "Додати в улюблені"}
          type="button"
        >
          <Heart
            className={cn("size-4 transition-transform", {
              "scale-110 fill-red-500 stroke-red-500": isFavorite,
            })}
          />
        </button>
        <button
          aria-label="Редагувати запис"
          className={ICON_BUTTON_CLASS}
          onClick={() => openEditMedia(item._id)}
          title="Редагувати: назва, сайт, перегляди"
          type="button"
        >
          <Pencil className="size-4" />
        </button>
        <button
          aria-label="Видалити зі списку"
          className={cn(ICON_BUTTON_CLASS, "hover:text-red-400")}
          onClick={() => setIsDeleteOpen(true)}
          title="Видалити зі списку"
          type="button"
        >
          <Trash2 className="size-4" />
        </button>
        <button
          aria-expanded={isOpen}
          aria-label={isOpen ? "Згорнути запис" : "Розгорнути запис"}
          className={cn(ICON_BUTTON_CLASS, "md:hidden")}
          onClick={() => setIsOpen((open) => !open)}
          type="button"
        >
          <ChevronDown
            className={cn("size-4 transition-transform", {
              "rotate-180": isOpen,
            })}
          />
        </button>
      </header>

      {/* phones, folded: the entry in one line and the most common action */}
      {!isOpen && (
        <div className="flex flex-col gap-2 md:hidden">
          <div className="flex items-center gap-3 text-sm">
            <button
              className="flex min-w-0 flex-1 cursor-pointer flex-wrap items-center gap-x-3 gap-y-1 text-left"
              onClick={() => setIsOpen(true)}
              type="button"
            >
              <span className="font-medium">{getFilterLabel(status)}</span>
              {!!rate && (
                <span className="flex items-center gap-1">
                  <Star className="size-3.5 fill-amber-400 stroke-amber-400" />
                  {rate}
                </span>
              )}
              <span className="text-muted-foreground tabular-nums">
                {episodesLabel} сер.
              </span>
            </button>
            {canAddEpisode && (
              <Button
                className="shrink-0"
                onClick={() => updateEpisodes(episodes + 1)}
                size="sm"
                variant="outline"
              >
                <PlusIcon />1 серія
              </Button>
            )}
          </div>
          {!!totalEpisodes && (
            <ProgressBar total={totalEpisodes} watched={episodes} />
          )}
        </div>
      )}

      <div className={cn("flex flex-col gap-4", { "max-md:hidden": !isOpen })}>
        <div className="flex flex-col gap-1.5">
          <span className={LABEL_CLASS}>Статус</span>
          <StatusPicker onChange={updateStatus} size="sm" value={status} />
        </div>

        <RateBar
          clearable
          label={<span className={LABEL_CLASS}>Оцінка</span>}
          onChange={(next) => {
            setRateValue(next);
            save(() => setRate(next ?? 0));
          }}
          value={rate || undefined}
        />

        <div className="flex flex-col gap-2">
          <Field label="Серії">
            <NumberInput
              label="Переглянуто серій"
              max={totalEpisodes}
              onChange={updateEpisodes}
              value={episodes}
            />
          </Field>
          {!!totalEpisodes && (
            <ProgressBar total={totalEpisodes} watched={episodes} />
          )}
        </div>

        <div className="text-muted-foreground flex flex-col gap-1 border-t border-white/10 pt-3 text-xs">
          <span suppressHydrationWarning>
            Додано {formatDate(item._creationTime)}
          </span>
          {item.website && (
            <a
              className="flex min-w-0 items-center gap-1 underline-offset-4 hover:text-white hover:underline"
              href={item.website}
              rel="noopener noreferrer"
              target="_blank"
            >
              <span className="truncate">{getHostname(item.website)}</span>
              <ExternalLink className="size-3.5 shrink-0" />
            </a>
          )}
        </div>
      </div>

      <DeleteEntryDialog
        item={item}
        onOpenChange={setIsDeleteOpen}
        open={isDeleteOpen}
      />
    </section>
  );
};

interface MyEntryPanelProps {
  anime: IAnimeDetails;
  /** The user's entry: undefined while it loads, null when not in the list. */
  item: IListItem | null | undefined;
}

/**
 * What the user keeps about the title: their list entry, edited in place, or
 * a way to add the title to the list when it is not there.
 */
export const MyEntryPanel = ({ anime, item }: MyEntryPanelProps) => {
  if (item === undefined) {
    return <Skeleton className="h-28 w-full rounded-xl md:h-[30rem]" />;
  }

  if (item === null) {
    return (
      <section aria-label="Мій запис" className={PANEL_CLASS}>
        <p className="text-muted-foreground text-sm">
          Цього тайтлу ще немає у вашому списку.
        </p>
        <Button
          onClick={() =>
            openCreateMedia(undefined, {
              id: anime.id,
              name: anime.title,
              image: anime.coverImage,
              bannerImage: anime.bannerImage,
              episodes: anime.episodes,
            })
          }
        >
          <PlusIcon />
          Додати до списку
        </Button>
      </section>
    );
  }

  // a new entry (deleted and added again) starts with fresh fields
  return <MyEntryEditor anime={anime} item={item} key={item._id} />;
};
