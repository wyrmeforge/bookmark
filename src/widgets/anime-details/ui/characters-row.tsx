import { UserRound } from "lucide-react";
import Image from "next/image";
import type { ICharacter } from "../api/use-anime-details";
import { CHARACTER_ROLE_LABELS } from "../config/labels";
import { ScrollRow } from "./scroll-row";

/** The title's characters, main ones first, each with the voice behind them. */
export const CharactersRow = ({ characters }: { characters: ICharacter[] }) =>
  characters.length ? (
    <ScrollRow title="Персонажі">
      {characters.map(({ id, image, name, role, voiceActor }) => (
        <li
          className="flex w-28 shrink-0 snap-start flex-col gap-2 md:w-32"
          key={id}
        >
          <div className="relative flex aspect-[3/4] items-center justify-center overflow-hidden border border-white/10 bg-white/[0.03]">
            {image ? (
              <Image
                alt={name}
                className="object-cover"
                fill
                sizes="(max-width: 767px) 112px, 128px"
                src={image}
              />
            ) : (
              <UserRound className="text-muted-foreground size-8" />
            )}
          </div>
          <div className="flex flex-col gap-0.5">
            <p className="line-clamp-2 text-sm font-medium">{name}</p>
            {role && (
              <p className="text-muted-foreground text-xs">
                {CHARACTER_ROLE_LABELS[role] ?? role}
              </p>
            )}
            {voiceActor && (
              <p
                className="text-muted-foreground line-clamp-1 text-xs"
                title="Сейю"
              >
                {voiceActor}
              </p>
            )}
          </div>
        </li>
      ))}
    </ScrollRow>
  ) : null;
