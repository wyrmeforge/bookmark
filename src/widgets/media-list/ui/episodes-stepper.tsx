import { MinusIcon, PlusIcon } from "lucide-react";
import { useState } from "react";
import { DropdownMenuItem } from "@/shared/ui/dropdown-menu";

interface IEpisodesStepperProps {
  onChange: (watchedEpisodes: number) => void;
  totalEpisodes: number;
  watchedEpisodes: number;
}

/**
 * Marks episodes as watched without opening the edit form. Keeps its own
 * count so quick taps add up before the server answers.
 */
const EpisodesStepper = ({
  totalEpisodes,
  watchedEpisodes,
  onChange,
}: IEpisodesStepperProps) => {
  const [count, setCount] = useState(watchedEpisodes);
  const [prevWatched, setPrevWatched] = useState(watchedEpisodes);

  if (watchedEpisodes !== prevWatched) {
    setPrevWatched(watchedEpisodes);
    setCount(watchedEpisodes);
  }

  const step = (delta: number) => (e: Event) => {
    e.preventDefault();
    const next = Math.min(totalEpisodes, Math.max(0, count + delta));
    if (next !== count) {
      setCount(next);
      onChange(next);
    }
  };

  const progress = totalEpisodes ? (count / totalEpisodes) * 100 : 0;

  return (
    <div className="px-2 py-1.5">
      <div className="flex items-center gap-2">
        <span className="text-muted-foreground text-xs">Серії</span>
        <div className="ml-auto flex items-center gap-1">
          <DropdownMenuItem
            aria-label="Мінус серія"
            className="h-8 w-8 cursor-pointer justify-center rounded-md border p-0"
            disabled={count <= 0}
            onSelect={step(-1)}
          >
            <MinusIcon className="h-4 w-4" />
          </DropdownMenuItem>
          <span className="min-w-14 text-center text-sm font-medium tabular-nums">
            {count}/{totalEpisodes}
          </span>
          <DropdownMenuItem
            aria-label="Плюс серія"
            className="h-8 w-8 cursor-pointer justify-center rounded-md border p-0"
            disabled={count >= totalEpisodes}
            onSelect={step(1)}
          >
            <PlusIcon className="h-4 w-4" />
          </DropdownMenuItem>
        </div>
      </div>
      <div className="bg-muted mt-2 h-1 overflow-hidden rounded-full">
        <div
          className="bg-primary h-full rounded-full transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
};

export { EpisodesStepper };
