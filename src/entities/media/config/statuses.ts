import type { LucideProps } from "lucide-react";
import {
  BookmarkIcon,
  CircleCheckIcon,
  CirclePauseIcon,
  CirclePlayIcon,
  CircleXIcon,
  HeartIcon,
  LibraryBigIcon,
} from "lucide-react";
import type { ForwardRefExoticComponent, RefAttributes } from "react";
import type { TMediaFilter, TMediaStatus } from "../model/types";
import { isListStatus } from "../model/types";

type IconComponent = ForwardRefExoticComponent<
  Omit<LucideProps, "ref"> & RefAttributes<SVGSVGElement>
>;

interface ColorClasses {
  bg: string;
  border: string;
  /** Selected chip: coloured glass border, a light tint and a soft glow. */
  glass: string;
  /** Unselected chip: the border takes the colour on hover. */
  hoverBorder: string;
  /** The icon of a chip, so each status keeps its colour while unselected. */
  icon: string;
  /** On a poster: the badge icon and its progress bar. */
  onImage: { bar: string; text: string };
  /** The line under the selected list tab and its glow. */
  tabIndicator: string;
  text: string;
}

export interface IMediaStatusFilterItem {
  color: ColorClasses;
  icon: IconComponent;
  key: TMediaFilter;
  label: string;
}

export const MEDIA_STATUS_FILTERS: readonly IMediaStatusFilterItem[] = [
  {
    key: "all",
    label: "Всі",
    icon: LibraryBigIcon,
    color: {
      bg: "bg-indigo-700",
      border: "border-indigo-700",
      glass:
        "border-indigo-500/50 bg-linear-to-r from-indigo-500/15 to-indigo-500/5 text-indigo-700 shadow-[0_0_14px_-4px] shadow-indigo-500/40 dark:text-indigo-300",
      hoverBorder: "hover:border-indigo-500/40",
      icon: "text-indigo-600 dark:text-indigo-400",
      onImage: { bar: "bg-indigo-400", text: "text-indigo-300" },
      tabIndicator: "bg-indigo-400 shadow-indigo-400/70",
      text: "text-indigo-700",
    },
  },
  {
    key: "watching",
    label: "Дивлюсь",
    icon: CirclePlayIcon,
    color: {
      bg: "bg-lime-700",
      border: "border-lime-700",
      glass:
        "border-lime-500/50 bg-linear-to-r from-lime-500/15 to-lime-500/5 text-lime-700 shadow-[0_0_14px_-4px] shadow-lime-500/40 dark:text-lime-300",
      hoverBorder: "hover:border-lime-500/40",
      icon: "text-lime-600 dark:text-lime-400",
      onImage: { bar: "bg-lime-400", text: "text-lime-300" },
      tabIndicator: "bg-lime-400 shadow-lime-400/70",
      text: "text-lime-700",
    },
  },
  {
    key: "scheduled",
    label: "Заплановано",
    icon: BookmarkIcon,
    color: {
      bg: "bg-blue-800",
      border: "border-blue-800",
      glass:
        "border-blue-500/50 bg-linear-to-r from-blue-500/15 to-blue-500/5 text-blue-700 shadow-[0_0_14px_-4px] shadow-blue-500/40 dark:text-blue-300",
      hoverBorder: "hover:border-blue-500/40",
      icon: "text-blue-600 dark:text-blue-400",
      onImage: { bar: "bg-blue-400", text: "text-blue-300" },
      tabIndicator: "bg-blue-400 shadow-blue-400/70",
      text: "text-blue-800",
    },
  },
  {
    key: "postponed",
    label: "Відкладено",
    icon: CirclePauseIcon,
    color: {
      bg: "bg-yellow-700",
      border: "border-yellow-700",
      glass:
        "border-amber-500/50 bg-linear-to-r from-amber-500/15 to-amber-500/5 text-amber-700 shadow-[0_0_14px_-4px] shadow-amber-500/40 dark:text-amber-300",
      hoverBorder: "hover:border-amber-500/40",
      icon: "text-amber-600 dark:text-amber-400",
      onImage: { bar: "bg-amber-400", text: "text-amber-300" },
      tabIndicator: "bg-amber-400 shadow-amber-400/70",
      text: "text-yellow-700",
    },
  },
  {
    key: "abandoned",
    label: "Закинуто",
    icon: CircleXIcon,
    color: {
      bg: "bg-red-900",
      border: "border-red-900",
      glass:
        "border-red-500/50 bg-linear-to-r from-red-500/15 to-red-500/5 text-red-700 shadow-[0_0_14px_-4px] shadow-red-500/40 dark:text-red-300",
      hoverBorder: "hover:border-red-500/40",
      icon: "text-red-600 dark:text-red-400",
      onImage: { bar: "bg-red-400", text: "text-red-300" },
      tabIndicator: "bg-red-400 shadow-red-400/70",
      text: "text-red-900",
    },
  },
  {
    key: "completed",
    label: "Завершено",
    icon: CircleCheckIcon,
    color: {
      bg: "bg-green-700",
      border: "border-green-700",
      glass:
        "border-emerald-500/50 bg-linear-to-r from-emerald-500/15 to-emerald-500/5 text-emerald-700 shadow-[0_0_14px_-4px] shadow-emerald-500/40 dark:text-emerald-300",
      hoverBorder: "hover:border-emerald-500/40",
      icon: "text-emerald-600 dark:text-emerald-400",
      onImage: { bar: "bg-emerald-400", text: "text-emerald-300" },
      tabIndicator: "bg-emerald-400 shadow-emerald-400/70",
      text: "text-green-700",
    },
  },
  {
    key: "favorite",
    label: "Улюблені",
    icon: HeartIcon,
    color: {
      bg: "bg-pink-800",
      border: "border-pink-800",
      glass:
        "border-pink-500/50 bg-linear-to-r from-pink-500/15 to-pink-500/5 text-pink-700 shadow-[0_0_14px_-4px] shadow-pink-500/40 dark:text-pink-300",
      hoverBorder: "hover:border-pink-500/40",
      icon: "text-pink-600 dark:text-pink-400",
      onImage: { bar: "bg-pink-400", text: "text-pink-300" },
      tabIndicator: "bg-pink-400 shadow-pink-400/70",
      text: "text-pink-800",
    },
  },
];

/** The filters that are real statuses, for status pickers. */
export const MEDIA_STATUS_OPTIONS = MEDIA_STATUS_FILTERS.filter(
  (item): item is IMediaStatusFilterItem & { key: TMediaStatus } =>
    isListStatus(item.key)
);

export const getFilterLabel = (key: string) =>
  MEDIA_STATUS_FILTERS.find((item) => item.key === key)?.label ?? "";
