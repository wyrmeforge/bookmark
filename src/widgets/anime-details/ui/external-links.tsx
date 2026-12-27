import { ExternalLink } from "lucide-react";
import type { IAnimeDetails, IExternalLink } from "../api/use-anime-details";
import { LINK_TYPE_LABELS } from "../config/labels";

const ANILIST_COLOR = "#02a9ff";

const LinkChip = ({ color, site, url }: Omit<IExternalLink, "id">) => (
  <li>
    <a
      className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-sm transition-colors hover:border-white/40 hover:bg-white/[0.08]"
      href={url}
      rel="noopener noreferrer"
      target="_blank"
    >
      <span
        className="size-2 shrink-0 rounded-full bg-white/40"
        style={color ? { backgroundColor: color } : undefined}
      />
      {site}
      <ExternalLink className="text-muted-foreground size-3.5 shrink-0" />
    </a>
  </li>
);

/**
 * Where to watch the title and read more about it: its AniList page, then
 * AniList's links grouped by kind, streaming first.
 */
export const ExternalLinks = ({ anime }: { anime: IAnimeDetails }) => {
  // the links come sorted by kind: each kind's group keeps that order
  const groups = new Map<string, IExternalLink[]>();
  for (const link of anime.externalLinks) {
    const type = link.type ?? "INFO";
    groups.set(type, [...(groups.get(type) ?? []), link]);
  }

  if (!(anime.siteUrl || groups.size)) {
    return null;
  }

  return (
    <div className="flex flex-col gap-3">
      {[...groups].map(([type, links]) => (
        <div className="flex flex-col gap-1.5" key={type}>
          <span className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
            {LINK_TYPE_LABELS[type] ?? type}
          </span>
          <ul className="flex flex-wrap gap-1.5">
            {links.map(({ id, ...link }) => (
              <LinkChip key={id} {...link} />
            ))}
          </ul>
        </div>
      ))}
      {anime.siteUrl && (
        <ul className="flex flex-wrap gap-1.5">
          <LinkChip color={ANILIST_COLOR} site="AniList" url={anime.siteUrl} />
        </ul>
      )}
    </div>
  );
};
