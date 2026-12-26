import Image from "next/image";
import { DialogDescription, DialogTitle } from "@/shared/ui/dialog";
import { Skeleton } from "@/shared/ui/skeleton";

interface IMediaModifyFormHeaderProps {
  bannerAlt?: string;
  bannerImage?: string;
  isCreate: boolean;
}

export const MediaModifyFormHeader = ({
  isCreate,
  bannerAlt,
  bannerImage,
}: IMediaModifyFormHeaderProps) => (
  <div className="relative h-60 shrink-0 border-b">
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

    <div className="from-background/100 via-background/40 to-background/20 absolute inset-0 bg-gradient-to-t" />

    <div className="absolute bottom-4 left-4">
      <DialogTitle className="text-lg font-semibold">
        {isCreate ? "Додавання нового аніме" : "Редагування аніме"}
      </DialogTitle>
      <DialogDescription className="text-muted-foreground mt-1 text-sm">
        {isCreate
          ? "Заповніть форму, щоб додати аніме до вашого списку."
          : "Оновіть інформацію про обране аніме."}
      </DialogDescription>
    </div>
  </div>
);
