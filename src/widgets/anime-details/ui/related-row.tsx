import { BookmarkCheck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { MEDIA_FORMAT_LABELS } from "@/entities/media";
import { getAnimeRoute } from "@/shared/config";
import type { IRelatedAnime } from "../api/use-anime-details";
import { RELATION_LABELS } from "../config/labels";
import { ScrollRow } from "./scroll-row";

interface RelatedRowProps {
  /** AniList ids of the titles that are in the user's list. */
  inList: Set<number>;
  items: IRelatedAnime[];
  title: string;
}

const describe = ({ format, relationType, seasonYear }: IRelatedAnime) =>
  [
    relationType && (RELATION_LABELS[relationType] ?? relationType),
    format && MEDIA_FORMAT_LABELS[format],
    seasonYear,
  ]
    .filter(Boolean)
    .join(" · ");

/** Titles next to this one, each a link to its own page. */
export const RelatedRow = ({ title, items, inList }: RelatedRowProps) =>
  items.length ? (
    <ScrollRow title={title}>
      {items.map((item) => (
        <li
          className="w-28 shrink-0 snap-start md:w-36"
          key={`${item.relationType ?? "rec"}-${item.id}`}
        >
          <Link
            className="group flex flex-col gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            href={getAnimeRoute(item.id)}
          >
            <div className="relative aspect-[2/3] overflow-hidden border border-white/10">
              <Image
                alt={item.name}
                className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                fill
                sizes="(max-width: 767px) 112px, 144px"
                src={item.image}
              />
              {inList.has(item.id) && (
                <span
                  className="absolute top-2 left-2 flex items-center gap-1 rounded-full bg-black/70 px-2 py-0.5 text-[11px] backdrop-blur-sm"
                  title="Є у вашому списку"
                >
                  <BookmarkCheck className="size-3" />У списку
                </span>
              )}
            </div>
            <div className="flex flex-col gap-0.5">
              <p className="line-clamp-2 text-sm font-medium">{item.name}</p>
              <p className="text-muted-foreground text-xs">{describe(item)}</p>
            </div>
          </Link>
        </li>
      ))}
    </ScrollRow>
  ) : null;
