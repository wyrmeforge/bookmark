import { v } from "convex/values";
import { internal } from "./_generated/api";
import type { Doc, Id } from "./_generated/dataModel";
import { action, internalMutation, internalQuery } from "./_generated/server";
import { fetchMedia } from "./anilist";
import { getUserId } from "./helpers";
import { INDEX_NAMES } from "./shared/enums";
import { statusValidator } from "./validators/list_item";

/** Most titles one import may carry. */
const MAX_IMPORT_ENTRIES = 5000;

/** Titles one insert mutation writes. */
const INSERT_BATCH_SIZE = 100;

const MAX_RATE = 10;

const BY_MAL_ID_QUERY = `
  query ByMalId($ids: [Int]) {
    Page(perPage: 50) {
      media(idMal_in: $ids, type: ANIME) {
        id
        idMal
        episodes
        title { english romaji }
        coverImage { extraLarge }
      }
    }
  }
`;

const BY_ID_QUERY = `
  query ById($ids: [Int]) {
    Page(perPage: 50) {
      media(id_in: $ids, type: ANIME) {
        id
        idMal
        episodes
        title { english romaji }
        coverImage { extraLarge }
      }
    }
  }
`;

interface AniListTitle {
  coverImage: { extraLarge: string | null } | null;
  episodes: number | null;
  id: number;
  idMal: number | null;
  title: { english: string | null; romaji: string | null } | null;
}

const importEntryValidator = v.object({
  /** AniList id: set in files this app exported, preferred over malId. */
  anilistId: v.optional(v.number()),
  malId: v.optional(v.number()),
  title: v.string(),
  status: statusValidator,
  watchedEpisodes: v.optional(v.number()),
  rate: v.optional(v.number()),
  viewedCount: v.optional(v.number()),
  isFavorite: v.optional(v.boolean()),
  comment: v.optional(v.string()),
});

type ImportEntry = typeof importEntryValidator.type;

const isId = (value: number | undefined): value is number =>
  value !== undefined && Number.isInteger(value) && value > 0;

const toRate = (score: number | undefined) =>
  score && score > 0 ? Math.min(Math.round(score), MAX_RATE) : undefined;

/** Episodes watched, never more than the title has; all of them when completed. */
const toWatchedEpisodes = (entry: ImportEntry, total: number | undefined) => {
  const watched = entry.watchedEpisodes ?? 0;
  if (entry.status === "completed" && total) {
    return total;
  }
  return total ? Math.min(watched, total) : watched;
};

const toListItem = (entry: ImportEntry, media: AniListTitle) => {
  const totalEpisodes = media.episodes ?? undefined;
  const comment = entry.comment?.trim();

  return {
    mediaApiId: String(media.id),
    name:
      entry.title.trim() ||
      media.title?.english ||
      media.title?.romaji ||
      String(media.id),
    image: media.coverImage?.extraLarge ?? "",
    status: entry.status,
    isFavorite: entry.isFavorite ?? false,
    rate: toRate(entry.rate),
    watchedEpisodes: toWatchedEpisodes(entry, totalEpisodes),
    viewedCount:
      entry.status === "completed"
        ? Math.max(entry.viewedCount ?? 0, 1)
        : entry.viewedCount,
    totalEpisodes,
    comment: comment || undefined,
  };
};

const listItemValidator = v.object({
  mediaApiId: v.string(),
  name: v.string(),
  image: v.string(),
  status: statusValidator,
  isFavorite: v.boolean(),
  rate: v.optional(v.number()),
  watchedEpisodes: v.optional(v.number()),
  viewedCount: v.optional(v.number()),
  totalEpisodes: v.optional(v.number()),
  comment: v.optional(v.string()),
});

/**
 * Adds the titles to the current user's list, skipping those already in it,
 * then pulls their details from AniList.
 */
export const insertImported = internalMutation({
  args: { items: v.array(listItemValidator) },
  handler: async (ctx, { items }) => {
    const userId = await getUserId(ctx);
    const insertedIds: Id<"lists">[] = [];
    const skipped: string[] = [];

    for (const item of items) {
      // biome-ignore lint/performance/noAwaitInLoops: each check must see the titles inserted before it
      const existing = await ctx.db
        .query("lists")
        .withIndex(INDEX_NAMES.LISTS_BY_USER_MEDIA, (q) =>
          q.eq("user", userId).eq("mediaApiId", item.mediaApiId)
        )
        .first();

      if (existing) {
        skipped.push(item.name);
        continue;
      }
      insertedIds.push(await ctx.db.insert("lists", { ...item, user: userId }));
    }

    if (insertedIds.length) {
      await ctx.scheduler.runAfter(0, internal.anilist.syncItems, {
        ids: insertedIds,
      });
    }
    return { added: insertedIds.length, skipped };
  },
});

/**
 * Imports a list read from a MyAnimeList-format file: finds each title on
 * AniList by its AniList id, else by its MyAnimeList id, and adds the ones
 * found and not yet in the list. Returns the titles skipped and not found.
 */
export const importList = action({
  args: { entries: v.array(importEntryValidator) },
  handler: async (
    ctx,
    { entries }
  ): Promise<{ added: number; skipped: string[]; notFound: string[] }> => {
    if (!(await ctx.auth.getUserIdentity())) {
      throw new Error("Unauthenticated call!");
    }
    if (entries.length > MAX_IMPORT_ENTRIES) {
      throw new Error("TOO_MANY_ENTRIES");
    }

    const anilistIds = [
      ...new Set(entries.map((e) => e.anilistId).filter(isId)),
    ];
    const malIds = [
      ...new Set(
        entries
          .filter((e) => !isId(e.anilistId))
          .map((e) => e.malId)
          .filter(isId)
      ),
    ];

    const [byId, byMal] = await Promise.all([
      fetchMedia<AniListTitle>(BY_ID_QUERY, anilistIds),
      fetchMedia<AniListTitle>(BY_MAL_ID_QUERY, malIds),
    ]);
    const mediaById = new Map(byId.map((media) => [media.id, media]));
    const mediaByMal = new Map(
      byMal.flatMap((media) => (media.idMal ? [[media.idMal, media]] : []))
    );

    const items: (typeof listItemValidator.type)[] = [];
    const notFound: string[] = [];

    for (const entry of entries) {
      const media = isId(entry.anilistId)
        ? mediaById.get(entry.anilistId)
        : isId(entry.malId) && mediaByMal.get(entry.malId);

      if (media) {
        items.push(toListItem(entry, media));
      } else {
        notFound.push(entry.title);
      }
    }

    let added = 0;
    const skipped: string[] = [];
    for (let start = 0; start < items.length; start += INSERT_BATCH_SIZE) {
      // biome-ignore lint/performance/noAwaitInLoops: batches go one after another so duplicates are caught
      const result = await ctx.runMutation(
        internal.list_transfer.insertImported,
        { items: items.slice(start, start + INSERT_BATCH_SIZE) }
      );
      added += result.added;
      skipped.push(...result.skipped);
    }

    return { added, skipped, notFound };
  },
});

interface ExportEntry {
  anilistId: number;
  comment?: string;
  format?: Doc<"lists">["format"];
  isFavorite?: boolean;
  malId?: number;
  rate?: number;
  status: Doc<"lists">["status"];
  title: string;
  totalEpisodes?: number;
  viewedCount?: number;
  watchedEpisodes?: number;
}

export const getOwnItems = internalQuery({
  handler: async (ctx) => {
    const userId = await getUserId(ctx);
    return await ctx.db
      .query("lists")
      .withIndex(INDEX_NAMES.LISTS_BY_USER, (q) => q.eq("user", userId))
      .collect();
  },
});

/**
 * The current user's list with each title's MyAnimeList id, for a
 * MyAnimeList-format file. Titles AniList has no MyAnimeList id for get none.
 */
export const exportList = action({
  handler: async (ctx): Promise<ExportEntry[]> => {
    const items: Doc<"lists">[] = await ctx.runQuery(
      internal.list_transfer.getOwnItems
    );
    const ids = [
      ...new Set(items.map((item) => Number(item.mediaApiId)).filter(isId)),
    ];
    const media = await fetchMedia<Pick<AniListTitle, "id" | "idMal">>(
      `query MalIds($ids: [Int]) {
        Page(perPage: 50) { media(id_in: $ids, type: ANIME) { id idMal } }
      }`,
      ids
    );
    const malIds = new Map(media.map(({ id, idMal }) => [id, idMal]));

    return items.map((item) => ({
      anilistId: Number(item.mediaApiId),
      malId: malIds.get(Number(item.mediaApiId)) ?? undefined,
      title: item.name,
      format: item.format,
      status: item.status,
      totalEpisodes: item.totalEpisodes,
      watchedEpisodes: item.watchedEpisodes,
      rate: item.rate,
      viewedCount: item.viewedCount,
      isFavorite: item.isFavorite,
      comment: item.comment,
    }));
  },
});
