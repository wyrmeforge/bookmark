import { Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { MEDIA_FORMAT_LABELS } from "@/entities/media";
import { getAnimeRoute } from "@/shared/config";
import type { IFeedItem } from "../api/use-home-feed";

export const FeedCard = ({
  id,
  name,
  image,
  score,
  format,
  episodes,
}: IFeedItem) => {
  const meta = [
    format ? (MEDIA_FORMAT_LABELS[format] ?? format) : undefined,
    episodes ? `${episodes} еп.` : undefined,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <li className="w-36 shrink-0 snap-start md:w-44">
      <Link
        className="group flex flex-col gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        href={getAnimeRoute(id)}
      >
        <div className="relative aspect-[2/3] overflow-hidden border border-white/10">
          <Image
            alt={name}
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            fill
            sizes="(max-width: 767px) 144px, 176px"
            src={image}
          />
          {score !== undefined && (
            <span className="absolute top-2 left-2 flex items-center gap-1 rounded-full bg-black/70 px-2 py-0.5 text-xs backdrop-blur-sm">
              <Star className="size-3 fill-current" />
              {score}
            </span>
          )}
        </div>
        <div className="flex flex-col gap-0.5">
          <p className="line-clamp-2 text-sm font-medium">{name}</p>
          {meta && <p className="text-muted-foreground text-xs">{meta}</p>}
        </div>
      </Link>
    </li>
  );
};
