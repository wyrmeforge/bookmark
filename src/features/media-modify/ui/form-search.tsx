import { useMemo, useState } from "react";
import { useDebounce } from "@/shared/lib/hooks";
import { FormCommandBox } from "@/shared/ui/form-command-box";
import { useSearchMedia } from "../api/use-search-media";
import { useRelationHints } from "../model/use-relation-hints";

export const FormSearch = () => {
  const [searchValue, setSearchValue] = useState("");
  const debouncedSearch = useDebounce(searchValue, 300);

  const { animeList, isAnimeListLoading } = useSearchMedia(debouncedSearch);
  const hints = useRelationHints(animeList);

  const items = useMemo(
    () =>
      animeList.map(({ relations: _relations, ...item }) => {
        const hint = hints.get(item.id);

        return {
          ...item,
          hint: hint?.text,
          isHintAccent: hint?.isInList,
        };
      }),
    [animeList, hints]
  );

  return (
    <FormCommandBox
      isLoading={isAnimeListLoading}
      items={items}
      label="Аніме"
      name="unity_info"
      onSearchChange={setSearchValue}
      placeholder="Знайти за назвою…"
    />
  );
};
