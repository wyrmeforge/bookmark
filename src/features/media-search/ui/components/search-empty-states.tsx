import { InfoIcon, Loader2Icon } from "lucide-react";
import { CommandEmpty } from "@/shared/ui/command";

interface SearchEmptyStatesProps {
  isInitEmpty: boolean;
  isLoading: boolean;
  isResultsEmpty: boolean;
  searchValue: string;
}

const SearchEmptyStates = ({
  isLoading,
  isInitEmpty,
  isResultsEmpty,
  searchValue,
}: SearchEmptyStatesProps) => (
  <>
    {isLoading && (
      <CommandEmpty className="flex flex-col items-center justify-center gap-2 py-6">
        <Loader2Icon className="text-muted-foreground h-6 w-6 animate-spin" />
        Завантаження…
      </CommandEmpty>
    )}
    {isResultsEmpty && (
      <CommandEmpty className="text-muted-foreground flex flex-col items-center justify-center py-6">
        {`За запитом "${searchValue}" нічого не знайдено.`}
      </CommandEmpty>
    )}
    {isInitEmpty && (
      <CommandEmpty className="text-muted-foreground flex items-center justify-center gap-1 py-6 text-center">
        <span className="flex flex-row items-center gap-1 text-sm">
          <InfoIcon />
          Почніть вводити назву аніме у полі пошуку, щоб знайти потрібні
          результати.
        </span>
      </CommandEmpty>
    )}
  </>
);

export { SearchEmptyStates };
