import { v } from "convex/values";
import { internal } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import {
  internalAction,
  internalMutation,
  internalQuery,
} from "./_generated/server";
import type { MediaFormat } from "./shared/enums";
import { MEDIA_FORMATS } from "./shared/enums";
import { aniListFields } from "./validators/list_item";

const ANILIST_URL = "https://graphql.anilist.co";

/** AniList returns at most 50 media per page. */
const BATCH_SIZE = 50;

const MEDIA_DETAILS_QUERY = `
  query MediaDetails($ids: [Int]) {
    Page(perPage: 50) {
      media(id_in: $ids, type: ANIME) {
        id
        genres
        seasonYear
        format
        episodes
        countryOfOrigin
        averageScore
        isAdult
        studios(isMain: true) {
          nodes {
            name
          }
        }
        relations {
          edges {
            relationType(version: 2)
            node {
              id
              type
            }
          }
        }
      }
    }
  }
`;

interface AniListMedia {
  averageScore: number | null;
  countryOfOrigin: string | null;
  episodes: number | null;
  format: string | null;
  genres: string[] | null;
  id: number;
  isAdult: boolean | null;
  relations: {
    edges: { node: { id: number; type: string }; relationType: string }[];
  } | null;
  seasonYear: number | null;
  studios: { nodes: { name: string }[] } | null;
}

/** The relations that make one franchise: its seasons, movies and side stories. */
const FRANCHISE_RELATIONS = ["PREQUEL", "SEQUEL", "PARENT", "SIDE_STORY"];

const getRelatedMediaIds = (media: AniListMedia) => [
  ...new Set(
    (media.relations?.edges ?? []).flatMap(({ node, relationType }) =>
      node.type === "ANIME" && FRANCHISE_RELATIONS.includes(relationType)
        ? [node.id]
        : []
    )
  ),
];

const isMediaFormat = (value: string | null): value is MediaFormat =>
  (MEDIA_FORMATS as readonly (string | null)[]).includes(value);

const RELATIONS_QUERY = `
  query MediaRelations($ids: [Int]) {
    Page(perPage: 50) {
      media(id_in: $ids, type: ANIME) {
        id
        format
        relations {
          edges {
            relationType(version: 2)
            node {
              id
              type
            }
          }
        }
      }
    }
  }
`;

/** How many times one request waits out AniList's rate limit before giving up. */
const MAX_RETRIES = 3;

const sleep = (ms: number) =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

const fetchMediaPage = async <T>(
  query: string,
  ids: number[]
): Promise<T[]> => {
  for (let attempt = 0; ; attempt += 1) {
    // biome-ignore lint/performance/noAwaitInLoops: a retry waits for the one before it
    const response = await fetch(ANILIST_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ query, variables: { ids } }),
    });

    if (response.status === 429 && attempt < MAX_RETRIES) {
      const seconds = Number(response.headers.get("Retry-After")) || 60;
      await sleep(seconds * 1000);
      continue;
    }
    if (!response.ok) {
      throw new Error(`AniList responded ${response.status}`);
    }

    const { data } = (await response.json()) as {
      data: { Page: { media: T[] } };
    };
    return data.Page.media;
  }
};

/** Every page of a query over the ids, one AniList request at a time. */
export const fetchMedia = async <T>(query: string, ids: number[]) => {
  const media: T[] = [];
  for (let start = 0; start < ids.length; start += BATCH_SIZE) {
    // biome-ignore lint/performance/noAwaitInLoops: one AniList request at a time keeps under its rate limit
    const page = await fetchMediaPage<T>(
      query,
      ids.slice(start, start + BATCH_SIZE)
    );
    media.push(...page);
  }
  return media;
};

/** Formats that count as a season of a series. */
const SEASON_FORMATS = new Set(["TV", "TV_SHORT", "ONA"]);

interface ChainStep {
  format: string | null;
  /** Whether the step back is a prequel; else it is the parent story. */
  isPrequel: boolean;
  /** The title one step closer to the franchise's start; null at the start. */
  previous: number | null;
}

const toChainStep = (
  media: Pick<AniListMedia, "format" | "relations">
): ChainStep => {
  const edges = (media.relations?.edges ?? []).filter(
    ({ node }) => node.type === "ANIME"
  );
  const prequel = edges.find(({ relationType }) => relationType === "PREQUEL");
  const parent = edges.find(({ relationType }) => relationType === "PARENT");
  return {
    format: media.format,
    isPrequel: !!prequel,
    previous: (prequel ?? parent)?.node.id ?? null,
  };
};

const hasSequel = (media: AniListMedia) =>
  !!media.relations?.edges.some(
    ({ node, relationType }) =>
      node.type === "ANIME" && relationType === "SEQUEL"
  );

/** The longest chain of prequels followed back to a franchise's start. */
const MAX_CHAIN = 40;

/**
 * For each title, the first title of its franchise and, for a season of a
 * series, its number. Both come from following prequels and parent stories
 * back on AniList, so season 3 knows season 1 even when the movie between
 * them is not in the list; movies and OVAs on the way are not counted.
 */
const findFranchises = async (media: AniListMedia[]) => {
  const steps = new Map<number, ChainStep>(
    media.map((entry) => [entry.id, toChainStep(entry)])
  );

  /** The ids from the title back to the start, and whether all are known. */
  const walk = (start: number) => {
    const path = [start];
    let last = start;
    while (true) {
      const step = steps.get(last);
      if (!step) {
        return { path, last, isDone: false };
      }
      if (step.previous === null || path.includes(step.previous)) {
        return { path, last, isDone: true };
      }
      last = step.previous;
      path.push(last);
    }
  };

  for (let round = 0; round < MAX_CHAIN; round += 1) {
    const unknown = [
      ...new Set(
        media
          .map((entry) => walk(entry.id))
          .flatMap(({ last, isDone }) => (isDone ? [] : [last]))
      ),
    ];
    if (unknown.length === 0) {
      break;
    }

    // biome-ignore lint/performance/noAwaitInLoops: each round needs the titles the last one found
    const found = await fetchMedia<
      Pick<AniListMedia, "id" | "format" | "relations">
    >(RELATIONS_QUERY, unknown);
    for (const id of unknown) {
      steps.set(id, { format: null, isPrequel: false, previous: null });
    }
    for (const entry of found) {
      steps.set(entry.id, toChainStep(entry));
    }
  }

  const countSeasons = (path: number[]) => {
    let count = 0;
    for (const id of path) {
      const step = steps.get(id);
      if (step?.format && SEASON_FORMATS.has(step.format)) {
        count += 1;
      }
      if (!step?.isPrequel) {
        break;
      }
    }
    return count;
  };

  return new Map(
    media.map((entry) => {
      const { path, last } = walk(entry.id);
      const seasons = countSeasons(path);
      const isSeason = !!entry.format && SEASON_FORMATS.has(entry.format);

      return [
        entry.id,
        {
          franchiseId: last,
          seasonNumber:
            isSeason && (seasons > 1 || hasSequel(entry)) ? seasons : undefined,
        },
      ];
    })
  );
};

const toPatch = (
  media: AniListMedia,
  franchise: { franchiseId: number; seasonNumber?: number }
) => ({
  genres: media.genres ?? undefined,
  seasonYear: media.seasonYear ?? undefined,
  format: isMediaFormat(media.format) ? media.format : undefined,
  studios: media.studios?.nodes.map(({ name }) => name),
  countryOfOrigin: media.countryOfOrigin ?? undefined,
  averageScore: media.averageScore ?? undefined,
  isAdult: media.isAdult ?? undefined,
  relatedMediaIds: getRelatedMediaIds(media),
  franchiseId: franchise.franchiseId,
  seasonNumber: franchise.seasonNumber,
  ...(media.episodes ? { totalEpisodes: media.episodes } : {}),
});

export const getMediaIds = internalQuery({
  args: { ids: v.optional(v.array(v.id("lists"))) },
  handler: async (ctx, { ids }) => {
    const items = ids
      ? await Promise.all(ids.map((id) => ctx.db.get(id)))
      : await ctx.db.query("lists").collect();

    return items.flatMap((item) =>
      item
        ? [
            {
              id: item._id,
              mediaApiId: Number(item.mediaApiId),
              user: item.user,
            },
          ]
        : []
    );
  },
});

export const applyMediaDetails = internalMutation({
  args: {
    patches: v.array(
      v.object({
        id: v.id("lists"),
        details: v.object({
          ...aniListFields,
          totalEpisodes: v.optional(v.number()),
        }),
      })
    ),
  },
  handler: async (ctx, { patches }) => {
    await Promise.all(
      patches.map(async ({ id, details }) => {
        if (await ctx.db.get(id)) {
          await ctx.db.patch(id, details);
        }
      })
    );
  },
});

/**
 * Copies genres, year, format, studios, country, score, the 18+ flag, the
 * related titles, the franchise's first title, the season number and the episode count from AniList onto list items,
 * then regroups the franchises of every user whose items it read. Without ids it updates every
 * item of every user: `npx convex run anilist:syncItems`.
 */
export const syncItems = internalAction({
  args: { ids: v.optional(v.array(v.id("lists"))) },
  handler: async (
    ctx,
    { ids }
  ): Promise<{ items: number; updated: number }> => {
    const items: {
      id: Id<"lists">;
      mediaApiId: number;
      user: Id<"users">;
    }[] = await ctx.runQuery(internal.anilist.getMediaIds, { ids });
    const byMediaId = new Map<number, Id<"lists">[]>();

    for (const { id, mediaApiId } of items) {
      if (Number.isInteger(mediaApiId)) {
        byMediaId.set(mediaApiId, [...(byMediaId.get(mediaApiId) ?? []), id]);
      }
    }

    const media = await fetchMedia<AniListMedia>(MEDIA_DETAILS_QUERY, [
      ...byMediaId.keys(),
    ]);
    const franchises = await findFranchises(media);
    const patches = media.flatMap((entry) =>
      (byMediaId.get(entry.id) ?? []).map((id) => ({
        id,
        details: toPatch(
          entry,
          franchises.get(entry.id) ?? { franchiseId: entry.id }
        ),
      }))
    );

    for (let start = 0; start < patches.length; start += BATCH_SIZE) {
      // biome-ignore lint/performance/noAwaitInLoops: small writes, one after another
      await ctx.runMutation(internal.anilist.applyMediaDetails, {
        patches: patches.slice(start, start + BATCH_SIZE),
      });
    }
    const updated = patches.length;

    await ctx.runMutation(internal.groups.regroupUsers, {
      userIds: [...new Set(items.map(({ user }) => user))],
    });

    return { items: items.length, updated };
  },
});
