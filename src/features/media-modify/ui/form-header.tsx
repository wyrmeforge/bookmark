import Image from "next/image";
import type { ReactNode } from "react";
import { cn } from "@/shared/lib/utils";
import { DialogDescription, DialogTitle } from "@/shared/ui/dialog";
import { Skeleton } from "@/shared/ui/skeleton";

interface IMediaModifyFormHeaderProps {
  /** Shown at the bottom right of the banner, across from the title. */
  action?: ReactNode;
  bannerAlt?: string;
  bannerImage?: string;
  isCreate: boolean;
  /** Replaces the generic heading; it must render a DialogTitle itself. */
  titleContent?: ReactNode;
}

export const MediaModifyFormHeader = ({
  action,
  isCreate,
  bannerAlt,
  bannerImage,
  titleContent,
}: IMediaModifyFormHeaderProps) => (
  <div className="relative h-44 shrink-0">
    {bannerImage ? (
      <Image
        alt={bannerAlt ?? "Аніме Банер"}
        className="object-cover"
        fill
        src={bannerImage}
      />
    ) : (
      <Skeleton className="absolute inset-0 h-full w-full" />
    )}

    <div className="from-background via-background/60 absolute inset-x-0 -bottom-px h-3/5 bg-linear-to-t to-transparent" />

    <div className="absolute right-4 bottom-4 left-4 flex items-end gap-3">
      <div className="min-w-0 flex-1">
        {titleContent ?? (
          <DialogTitle className="line-clamp-2 text-lg font-semibold">
            {isCreate ? "Додати аніме" : "Редагувати аніме"}
          </DialogTitle>
        )}
        <DialogDescription
          className={cn("text-muted-foreground mt-1 text-sm", {
            "sr-only": !isCreate,
          })}
        >
          {isCreate
            ? "Достатньо назви і статусу, решту можна додати пізніше."
            : "Змініть статус, прогрес чи нотатки."}
        </DialogDescription>
      </div>
      {action}
    </div>
  </div>
);
