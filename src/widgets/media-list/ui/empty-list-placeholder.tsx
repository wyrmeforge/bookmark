import { PlusIcon } from "lucide-react";
import Image from "next/image";
import type { TMediaFilter } from "@/entities/media";
import { isListStatus, MEDIA_STATUS_FILTERS } from "@/entities/media";
import {
  CREATE_SHORTCUT_LABEL,
  openCreateMedia,
} from "@/features/media-modify";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import placeholder from "../../../../public/empty-placcecholder.png";

const COPY: Record<TMediaFilter, { title: string; text: string }> = {
  all: {
    title: "Список ще порожній",
    text: "Знайди перше аніме через пошук або додай його вручну — далі буде тільки цікавіше.",
  },
  watching: {
    title: "Зараз нічого не дивишся",
    text: "Саме час обрати, з чого почати вечір.",
  },
  scheduled: {
    title: "Планів поки немає",
    text: "Збирай тут усе, що хочеш подивитись згодом, щоб нічого не загубилось.",
  },
  postponed: {
    title: "Нічого не відкладено",
    text: "Схоже, ти доводиш усе до кінця. Поважаю.",
  },
  abandoned: {
    title: "Жодного закинутого",
    text: "Або тобі щастить з вибором, або терпіння в тебе безмежне.",
  },
  completed: {
    title: "Ще нічого не завершено",
    text: "Перший тайтл, доглянутий до фінальних титрів, з'явиться тут.",
  },
  favorite: {
    title: "Улюблених поки немає",
    text: "Познач серцем те, що зачепило найбільше.",
  },
};

interface EmptyListPlaceholderProps {
  currentFilter: TMediaFilter;
}

const EmptyListPlaceholder = ({ currentFilter }: EmptyListPlaceholderProps) => {
  const initialStatus = isListStatus(currentFilter) ? currentFilter : undefined;
  const filter =
    MEDIA_STATUS_FILTERS.find(({ key }) => key === currentFilter) ??
    MEDIA_STATUS_FILTERS[0];
  const { title, text } = COPY[filter.key];
  const Icon = filter.icon;

  return (
    <div className="flex h-full w-full items-center justify-center overflow-hidden px-6 pt-16 pb-[100px] md:pt-0 md:pb-4">
      <div className="flex w-full max-w-4xl flex-col items-center gap-6 md:flex-row md:gap-12">
        <div className="relative aspect-[5/6] w-48 shrink-0 sm:w-60 md:w-80">
          <div
            aria-hidden
            className={cn(
              "absolute inset-[12%] rounded-full opacity-25 blur-3xl",
              filter.color.onImage.bar
            )}
          />
          <Image
            alt=""
            className="animate-in fade-in slide-in-from-bottom-4 relative [mask-image:linear-gradient(to_bottom,black_70%,transparent)] object-contain duration-700"
            fill
            priority
            sizes="(min-width: 768px) 320px, 240px"
            src={placeholder}
          />
        </div>

        <div className="animate-in fade-in slide-in-from-bottom-2 flex flex-col items-center gap-4 text-center duration-500 md:items-start md:text-left">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium",
              filter.color.glass
            )}
          >
            <Icon className="size-3.5" />
            {filter.label}
          </span>
          <h2 className="text-foreground text-3xl font-bold tracking-tight text-balance md:text-4xl">
            {title}
          </h2>
          <p className="text-muted-foreground max-w-sm text-pretty">{text}</p>
          <div className="mt-2 flex items-center gap-3">
            <Button
              className={cn(
                "border transition-shadow hover:shadow-[0_0_20px_-4px]",
                filter.color.glass
              )}
              onClick={() => openCreateMedia(initialStatus)}
              size="lg"
              variant="ghost"
            >
              <PlusIcon />
              Додати аніме
            </Button>
            <span className="text-muted-foreground hidden items-center gap-1.5 text-sm md:inline-flex">
              або
              <kbd className="bg-muted text-foreground rounded border border-white/10 px-1.5 py-0.5 font-mono text-xs">
                {CREATE_SHORTCUT_LABEL}
              </kbd>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export { EmptyListPlaceholder };
