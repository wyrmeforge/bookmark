import { ClientError } from "graphql-request";
import useSWR from "swr";
import type { TMediaFormat } from "@/entities/media";
import { fetcher } from "@/shared/api";
import { RELATION_ORDER } from "../config/labels";
import { toPlainText } from "../model/plain-text";
import { ANIME_DETAILS_QUERY } from "./anime-details-query";

interface MediaTitle {
  english: string | null;
  native?: string | null;
  romaji: string;
}

interface FuzzyDate {
  day: number | null;
  month: number | null;
  year: number | null;
}

interface MediaCardNode {
  coverImage: { large: string };
  format: TMediaFormat | null;
  id: number;
  seasonYear: number | null;
  title: MediaTitle;
  type: string;
}

interface AniListExternalLink {
  color: string | null;
  id: number;
  site: string;
  type: string | null;
  url: string | null;
}

interface AniListTag {
  id: number;
  isGeneralSpoiler: boolean | null;
  isMediaSpoiler: boolean | null;
  name: string;
  rank: number | null;
}

interface AniListCharacterEdge {
  node: {
    id: number;
    image: { medium: string | null } | null;
    name: { full: string | null } | null;
  };
  role: string | null;
  voiceActors: { id: number; name: { full: string | null } | null }[] | null;
}

interface AniListAnime {
  averageScore: number | null;
  bannerImage: string | null;
  characters: { edges: AniListCharacterEdge[] } | null;
  countryOfOrigin: string | null;
  coverImage: { color: string | null; extraLarge: string };
  description: string | null;
  duration: number | null;
  endDate: FuzzyDate | null;
  episodes: number | null;
  externalLinks: AniListExternalLink[] | null;
  format: TMediaFormat | null;
  genres: string[] | null;
  id: number;
  nextAiringEpisode: { airingAt: number; episode: number } | null;
  popularity: number | null;
  recommendations: {
    nodes: { mediaRecommendation: MediaCardNode | null }[];
  } | null;
  relations: {
    edges: { node: MediaCardNode; relationType: string }[];
  } | null;
  season: string | null;
  seasonYear: number | null;
  siteUrl: string | null;
  source: string | null;
  startDate: FuzzyDate | null;
  status: string | null;
  studios: { nodes: { id: number; name: string }[] } | null;
  tags: AniListTag[] | null;
  title: MediaTitle;
  trailer: { id: string; site: string } | null;
}

interface AnimeDetailsResponse {
  Media: AniListAnime | null;
}

export interface IRelatedAnime {
  format?: TMediaFormat;
  id: number;
  image: string;
  name: string;
  /** How it relates to the open title; none for a recommendation. */
  relationType?: string;
  seasonYear?: number;
}

export interface IExternalLink {
  color?: string;
  id: number;
  site: string;
  /** STREAMING, INFO or SOCIAL, as AniList sorts them. */
  type?: string;
  url: string;
}

export interface ITag {
  id: number;
  isSpoiler: boolean;
  name: string;
  /** How much of the title it fits, 0–100. */
  rank?: number;
}

export interface ICharacter {
  id: number;
  image?: string;
  name: string;
  /** MAIN, SUPPORTING or BACKGROUND. */
  role?: string;
  voiceActor?: string;
}

export interface IAnimeDetails {
  averageScore?: number;
  bannerImage?: string;
  characters: ICharacter[];
  color?: string;
  countryOfOrigin?: string;
  coverImage: string;
  description: string;
  duration?: number;
  endDate?: FuzzyDate;
  episodes?: number;
  externalLinks: IExternalLink[];
  format?: TMediaFormat;
  genres: string[];
  id: number;
  nativeTitle?: string;
  nextAiringEpisode?: { airingAt: number; episode: number };
  popularity?: number;
  recommendations: IRelatedAnime[];
  relations: IRelatedAnime[];
  /** The romaji title, when the main title is the English one. */
  romajiTitle?: string;
  season?: string;
  seasonYear?: number;
  siteUrl?: string;
  source?: string;
  startDate?: FuzzyDate;
  status?: string;
  studios: string[];
  tags: ITag[];
  title: string;
  /** The YouTube id of the trailer, when it is on YouTube. */
  trailerId?: string;
}

export type TFuzzyDate = FuzzyDate;

const getTitle = (title: MediaTitle) => title.english || title.romaji;

const toRelated = (
  node: MediaCardNode,
  relationType?: string
): IRelatedAnime => ({
  id: node.id,
  name: getTitle(node.title),
  image: node.coverImage.large,
  format: node.format ?? undefined,
  seasonYear: node.seasonYear ?? undefined,
  relationType,
});

const relationRank = (type: string) => {
  const idx = RELATION_ORDER.indexOf(type);
  return idx === -1 ? RELATION_ORDER.length : idx;
};

type TNoNulls<T> = { [K in keyof T]: Exclude<T[K], null> | undefined };

/** AniList sends null for what it does not know; the page reads undefined. */
const dropNulls = <T extends object>(value: T) =>
  Object.fromEntries(
    Object.entries(value).map(([key, field]) => [key, field ?? undefined])
  ) as TNoNulls<T>;

// only anime have a page here: manga and novels are left out
const toRelations = (media: AniListAnime) =>
  (media.relations?.edges ?? [])
    .filter(({ node }) => node.type === "ANIME")
    .sort((a, b) => relationRank(a.relationType) - relationRank(b.relationType))
    .map(({ node, relationType }) => toRelated(node, relationType));

const toRecommendations = (media: AniListAnime) =>
  (media.recommendations?.nodes ?? []).flatMap(({ mediaRecommendation }) =>
    mediaRecommendation?.type === "ANIME"
      ? [toRelated(mediaRecommendation)]
      : []
  );

/** Streaming sites first, then the rest; links without an address are left out. */
const LINK_ORDER = ["STREAMING", "INFO", "SOCIAL"];

const linkRank = (type = "INFO") => {
  const idx = LINK_ORDER.indexOf(type);
  return idx === -1 ? LINK_ORDER.length : idx;
};

const toExternalLinks = (media: AniListAnime): IExternalLink[] =>
  (media.externalLinks ?? [])
    .flatMap(({ color, id, site, type, url }) =>
      url
        ? [
            {
              color: color ?? undefined,
              id,
              site,
              type: type ?? undefined,
              url,
            },
          ]
        : []
    )
    .sort((a, b) => linkRank(a.type) - linkRank(b.type));

const toTags = (media: AniListAnime): ITag[] =>
  (media.tags ?? [])
    .map(({ id, isGeneralSpoiler, isMediaSpoiler, name, rank }) => ({
      id,
      name,
      rank: rank ?? undefined,
      isSpoiler: Boolean(isGeneralSpoiler || isMediaSpoiler),
    }))
    .sort((a, b) => (b.rank ?? 0) - (a.rank ?? 0));

const toCharacters = (media: AniListAnime): ICharacter[] =>
  (media.characters?.edges ?? []).flatMap(({ node, role, voiceActors }) =>
    node.name?.full
      ? [
          {
            id: node.id,
            name: node.name.full,
            image: node.image?.medium ?? undefined,
            role: role ?? undefined,
            voiceActor: voiceActors?.[0]?.name?.full ?? undefined,
          },
        ]
      : []
  );

const toDetails = (media: AniListAnime): IAnimeDetails => {
  const fields = dropNulls(media);
  const title = getTitle(media.title);

  return {
    ...fields,
    id: media.id,
    title,
    romajiTitle: media.title.romaji === title ? undefined : media.title.romaji,
    nativeTitle: media.title.native ?? undefined,
    description: toPlainText(fields.description ?? ""),
    coverImage: media.coverImage.extraLarge,
    color: media.coverImage.color ?? undefined,
    genres: fields.genres ?? [],
    trailerId: media.trailer?.site === "youtube" ? media.trailer.id : undefined,
    studios: media.studios?.nodes.map(({ name }) => name) ?? [],
    externalLinks: toExternalLinks(media),
    tags: toTags(media),
    characters: toCharacters(media),
    relations: toRelations(media),
    recommendations: toRecommendations(media),
  };
};

export const useAnimeDetails = (id: number) => {
  const { data, error, isLoading, isValidating, mutate } =
    useSWR<AnimeDetailsResponse>([ANIME_DETAILS_QUERY, { id }], fetcher, {
      revalidateOnFocus: false,
    });

  const isNotFound =
    (error instanceof ClientError && error.response.status === 404) ||
    data?.Media === null;

  return {
    anime: data?.Media ? toDetails(data.Media) : undefined,
    isLoading,
    isNotFound,
    isError: Boolean(error) && !isNotFound,
    isRetrying: isValidating,
    retry: () => mutate(),
  };
};
