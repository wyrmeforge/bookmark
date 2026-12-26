import dayjs from "dayjs";
import Image from "next/image";
import type { IListItem } from "@/entities/media/model/convex/constants";
import { getTranslatedMediaUserStatus } from "@/shared/lib/helpers/get-translated-media-user-status";
import { CommandItem } from "@/shared/ui/command";

interface SearchCommandItemProps {
  handleClick: () => void;
  item: IListItem;
}

const SearchCommandItem = ({ item, handleClick }: SearchCommandItemProps) => {
  const { image, name, status, _creationTime } = item;

  return (
    <CommandItem
      className="group hover:bg-muted/80 focus:bg-muted/10 flex items-start gap-3 rounded-md p-2 transition-colors hover:cursor-pointer"
      onSelect={handleClick}
      tabIndex={0}
    >
      {image && (
        <div className="relative h-24 w-16 flex-shrink-0 overflow-hidden rounded-md border">
          <Image
            alt={name}
            className="object-cover"
            fill
            src={image}
            unoptimized
          />
        </div>
      )}
      <div className="flex h-24 flex-1 flex-col justify-between">
        <div className="flex items-center justify-between gap-2">
          <div className="truncate text-base leading-snug font-semibold">
            {name}
          </div>
          <div className="bg-muted text-muted-foreground rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap transition-colors group-hover:bg-black group-hover:text-white">
            {getTranslatedMediaUserStatus(status)}
          </div>
        </div>
        <div className="text-md text-muted-foreground mt-1">
          {dayjs(_creationTime).format("DD.MM.YYYY")}
        </div>
      </div>
    </CommandItem>
  );
};

export { SearchCommandItem };
