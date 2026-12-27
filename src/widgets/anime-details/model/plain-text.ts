const ENTITIES: Record<string, string> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#039;": "'",
  "&#39;": "'",
  "&nbsp;": " ",
  "&mdash;": "—",
  "&ndash;": "–",
  "&hellip;": "…",
};

/**
 * AniList's description as plain text: line breaks kept, tags, spoilers
 * (~!…!~) and markdown emphasis dropped. React escapes what is left.
 */
export const toPlainText = (description: string) =>
  description
    .replace(/<br\s*\/?>/giu, "\n")
    .replace(/<[^>]+>/gu, "")
    .replace(/~![\s\S]*?!~/gu, "")
    .replace(/\*\*|__/gu, "")
    .replace(/&[#\w]+;/gu, (entity) => ENTITIES[entity] ?? entity)
    .replace(/[ \t]+\n/gu, "\n")
    .replace(/\n{3,}/gu, "\n\n")
    .trim();
