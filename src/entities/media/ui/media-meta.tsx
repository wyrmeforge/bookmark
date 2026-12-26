import { CardDescription, CardTitle } from "@/shared/ui/card";
import type { IListItem } from "../model/convex/constants";

interface MediaMetaProps {
  createdDate: string;
  episode?: number;
  rate: IListItem["rate"];
  title: IListItem["name"];
}

export const MediaMeta = ({ title, rate, createdDate }: MediaMetaProps) => (
  <div className="absolute right-0 bottom-0 left-0 z-20 flex h-auto flex-col justify-center gap-1 bg-gradient-to-t from-black/80 via-black/40 to-transparent py-2 backdrop-blur-sm backdrop-brightness-[90%] md:min-h-[70px]">
    <div className="flex flex-col gap-2 px-2 md:px-5">
      <CardTitle className="line-clamp-2 truncate text-sm whitespace-pre-wrap text-white">
        {title}
      </CardTitle>
      <CardDescription className="hidden items-center justify-between text-sm text-white md:flex">
        {createdDate}
        {rate && (
          <span className="text-md font-medium">
            {rate} <span className="font-bold">/ 10</span>
          </span>
        )}
      </CardDescription>
    </div>
  </div>
);
