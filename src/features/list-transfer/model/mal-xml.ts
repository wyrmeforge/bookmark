import type { ListStatus, MediaFormat } from "@convex/shared/enums";

/** One title read from a MyAnimeList-format file. */
export interface IImportEntry {
  anilistId?: number;
  comment?: string;
  isFavorite?: boolean;
  malId?: number;
  rate?: number;
  status: ListStatus;
  title: string;
  viewedCount?: number;
  watchedEpisodes?: number;
}

/** One title of the list, written to a MyAnimeList-format file. */
export interface IExportEntry {
  anilistId: number;
  comment?: string;
  format?: MediaFormat;
  isFavorite?: boolean;
  malId?: number;
  rate?: number;
  status: ListStatus;
  title: string;
  totalEpisodes?: number;
  viewedCount?: number;
  watchedEpisodes?: number;
}

export interface IParsedList {
  entries: IImportEntry[];
  /** Titles whose status the app does not know. */
  unknownStatus: string[];
}

/** MyAnimeList statuses by name and by the number older exports use. */
const STATUS_FROM_MAL: Record<string, ListStatus> = {
  watching: "watching",
  completed: "completed",
  "on-hold": "postponed",
  dropped: "abandoned",
  "plan to watch": "scheduled",
  "1": "watching",
  "2": "completed",
  "3": "postponed",
  "4": "abandoned",
  "6": "scheduled",
};

const STATUS_TO_MAL: Record<ListStatus, string> = {
  watching: "Watching",
  completed: "Completed",
  postponed: "On-Hold",
  abandoned: "Dropped",
  scheduled: "Plan to Watch",
};

const FORMAT_TO_MAL: Record<MediaFormat, string> = {
  TV: "TV",
  TV_SHORT: "TV",
  MOVIE: "Movie",
  SPECIAL: "Special",
  OVA: "OVA",
  ONA: "ONA",
  MUSIC: "Music",
};

const text = (node: Element, name: string) =>
  node.querySelector(name)?.textContent?.trim() ?? "";

const positiveNumber = (value: string) => {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : undefined;
};

export class InvalidListFileError extends Error {}

/**
 * Reads a MyAnimeList-format XML export, as MyAnimeList, AniHub, Shikimori
 * and this app write it.
 */
export const parseMalXml = (xml: string): IParsedList => {
  const doc = new DOMParser().parseFromString(xml, "application/xml");

  if (
    doc.querySelector("parsererror") ||
    doc.documentElement.nodeName !== "myanimelist"
  ) {
    throw new InvalidListFileError();
  }

  const entries: IImportEntry[] = [];
  const unknownStatus: string[] = [];

  for (const node of doc.querySelectorAll("anime")) {
    const title = text(node, "series_title");
    const status = STATUS_FROM_MAL[text(node, "my_status").toLowerCase()];

    if (!status) {
      unknownStatus.push(title);
      continue;
    }

    entries.push({
      anilistId: positiveNumber(text(node, "series_anilist_id")),
      malId: positiveNumber(text(node, "series_animedb_id")),
      title,
      status,
      watchedEpisodes: positiveNumber(text(node, "my_watched_episodes")),
      rate: positiveNumber(text(node, "my_score")),
      viewedCount: positiveNumber(text(node, "my_times_watched")),
      isFavorite: text(node, "my_favorite") === "1" || undefined,
      comment: text(node, "my_comments") || undefined,
    });
  }

  return { entries, unknownStatus };
};

const cdata = (value: string) =>
  `<![CDATA[${value.replaceAll("]]>", "]]]]><![CDATA[>")}]]>`;

const tag = (name: string, value: string | number) =>
  `    <${name}>${value}</${name}>`;

const toAnimeXml = (entry: IExportEntry) =>
  [
    "  <anime>",
    tag("series_animedb_id", entry.malId ?? 0),
    tag("series_anilist_id", entry.anilistId),
    tag("series_title", cdata(entry.title)),
    tag("series_type", entry.format ? FORMAT_TO_MAL[entry.format] : ""),
    tag("series_episodes", entry.totalEpisodes ?? 0),
    tag("my_watched_episodes", entry.watchedEpisodes ?? 0),
    tag("my_start_date", "0000-00-00"),
    tag("my_finish_date", "0000-00-00"),
    tag("my_score", entry.rate ?? 0),
    tag("my_status", STATUS_TO_MAL[entry.status]),
    tag("my_times_watched", entry.viewedCount ?? 0),
    tag("my_favorite", entry.isFavorite ? 1 : 0),
    tag("my_comments", cdata(entry.comment ?? "")),
    tag("update_on_import", 1),
    "  </anime>",
  ].join("\n");

/**
 * A MyAnimeList-format XML export of the list. MyAnimeList and other sites
 * read it; series_anilist_id and my_favorite are this app's own tags, so a
 * re-import keeps titles that have no MyAnimeList id and the favourites.
 */
export const buildMalXml = (entries: IExportEntry[], userName: string) =>
  [
    '<?xml version="1.0" encoding="UTF-8" ?>',
    "<myanimelist>",
    "  <myinfo>",
    tag("user_name", cdata(userName)),
    tag("user_export_type", 1),
    tag("user_total_anime", entries.length),
    "  </myinfo>",
    ...entries.map(toAnimeXml),
    "</myanimelist>",
    "",
  ].join("\n");
