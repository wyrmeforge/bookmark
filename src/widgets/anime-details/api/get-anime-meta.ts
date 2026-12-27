import { toPlainText } from "../model/plain-text";
import { ANIME_TITLE_QUERY } from "./anime-details-query";

interface AnimeTitleResponse {
  data?: {
    Media: {
      coverImage: { large: string } | null;
      description: string | null;
      title: { english: string | null; romaji: string };
    } | null;
  };
}

export interface IAnimeMeta {
  description?: string;
  image?: string;
  title: string;
}

/** A day: titles and posters rarely change. */
const REVALIDATE_SECONDS = 60 * 60 * 24;

/** Long enough for a link preview, short enough to stay one paragraph. */
const DESCRIPTION_LENGTH = 200;

const shorten = (text: string) =>
  text.length > DESCRIPTION_LENGTH
    ? `${text.slice(0, DESCRIPTION_LENGTH).trimEnd()}…`
    : text;

/**
 * The title's name, description and poster for the page's metadata, asked on
 * the server; nothing when AniList does not answer, so the page keeps its
 * default title instead of failing.
 */
export const getAnimeMeta = async (
  id: number
): Promise<IAnimeMeta | undefined> => {
  const endpoint = process.env.NEXT_PUBLIC_ANI_LIST_API;
  if (!endpoint) {
    return;
  }

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: ANIME_TITLE_QUERY, variables: { id } }),
      next: { revalidate: REVALIDATE_SECONDS },
    });
    if (!response.ok) {
      return;
    }
    const { data } = (await response.json()) as AnimeTitleResponse;
    const media = data?.Media;
    if (!media) {
      return;
    }
    const description = toPlainText(media.description ?? "");

    return {
      title: media.title.english || media.title.romaji,
      description: description ? shorten(description) : undefined,
      image: media.coverImage?.large,
    };
  } catch {
    // AniList did not answer: the page keeps its default title
  }
};
