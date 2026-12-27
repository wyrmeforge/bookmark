import { RepeatIcon, TvIcon } from "lucide-react";
import type { ReactNode } from "react";
import { useFormContext } from "react-hook-form";
import type { TMediaModifyFormValues } from "../model/schema";
import { FormCounter } from "./form-counter";
import { PanelSectionTitle } from "./panel-section-title";

interface IFormProgressSectionProps {
  animeEpisodes?: number;
}

interface ICounterRowProps {
  children?: ReactNode;
  counter: ReactNode;
  hint: string;
  icon: ReactNode;
  iconClassName: string;
  title: string;
}

const CounterRow = ({
  children,
  counter,
  hint,
  icon,
  iconClassName,
  title,
}: ICounterRowProps) => (
  <div className="bg-muted/30 space-y-3 rounded-lg p-3">
    <div className="flex items-center gap-3">
      <span
        className={`flex size-9 shrink-0 items-center justify-center rounded-full ${iconClassName}`}
      >
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <div className="text-sm font-medium">{title}</div>
        <div className="text-muted-foreground truncate text-xs">{hint}</div>
      </div>
      {counter}
    </div>
    {children}
  </div>
);

/** Watched episodes with a progress bar, and how many times it was watched. */
export const FormProgressSection = ({
  animeEpisodes,
}: IFormProgressSectionProps) => {
  const { setValue, watch } = useFormContext<TMediaModifyFormValues>();
  const watchedEpisodes = Number(watch("watchedEpisodes")) || 0;
  // a film (one episode) has nothing to count
  const showEpisodes = animeEpisodes !== 1;
  const isAllWatched =
    Boolean(animeEpisodes) && watchedEpisodes === animeEpisodes;
  let episodesHint = "скільки переглянуто";
  if (animeEpisodes) {
    episodesHint = isAllWatched ? "усі переглянуто" : `з ${animeEpisodes}`;
  }
  const progress = animeEpisodes
    ? Math.min(100, Math.round((watchedEpisodes / animeEpisodes) * 100))
    : 0;

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <PanelSectionTitle>Прогрес</PanelSectionTitle>
        {showEpisodes && animeEpisodes && !isAllWatched ? (
          <button
            className="text-muted-foreground hover:text-foreground text-xs underline-offset-2 hover:underline"
            onClick={() =>
              setValue("watchedEpisodes", animeEpisodes, { shouldDirty: true })
            }
            type="button"
          >
            переглянуто всі
          </button>
        ) : null}
      </div>
      {showEpisodes && (
        <CounterRow
          counter={
            <FormCounter
              label="Серії"
              max={animeEpisodes}
              name="watchedEpisodes"
            />
          }
          hint={episodesHint}
          icon={<TvIcon size={16} />}
          iconClassName="bg-emerald-500/15 text-emerald-500"
          title="Серії"
        >
          {animeEpisodes ? (
            <div className="bg-muted h-1.5 overflow-hidden rounded-full">
              <div
                className="h-full rounded-full bg-emerald-500 transition-[width] duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          ) : null}
        </CounterRow>
      )}
      <CounterRow
        counter={
          <FormCounter label="Переглядів" max={100} name="viewedCount" />
        }
        hint="кількість разів"
        icon={<RepeatIcon size={16} />}
        iconClassName="bg-sky-500/15 text-sky-500"
        title="Переглядів"
      />
    </section>
  );
};
