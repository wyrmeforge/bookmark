import clsx from "clsx";
import { HeartIcon } from "lucide-react";
import { useFormContext } from "react-hook-form";
import type { TMediaModifyFormValues } from "../model/schema";

/** Favorite as a glass heart on the banner: one click. */
export const FormFavoriteToggle = () => {
  const { setValue, watch } = useFormContext<TMediaModifyFormValues>();
  const isFavorite = Boolean(watch("isFavorite"));
  const label = isFavorite ? "Прибрати з улюблених" : "Додати до улюблених";

  return (
    <button
      aria-label={label}
      aria-pressed={isFavorite}
      className={clsx(
        "focus-visible:ring-ring flex size-9 shrink-0 items-center justify-center rounded-full border backdrop-blur-md transition-all focus-visible:ring-2 focus-visible:outline-hidden",
        isFavorite
          ? "border-pink-500/50 bg-pink-500/20 text-pink-500 shadow-[0_0_14px_-4px] shadow-pink-500/60"
          : "bg-background/50 text-muted-foreground hover:text-foreground border-white/15 hover:border-pink-500/40"
      )}
      onClick={() => setValue("isFavorite", !isFavorite, { shouldDirty: true })}
      title={label}
      type="button"
    >
      <HeartIcon
        className={clsx("transition-transform", { "scale-110": isFavorite })}
        fill={isFavorite ? "currentColor" : "none"}
        size={18}
      />
    </button>
  );
};
