import { api } from "@convex/api";
import { useQuery } from "convex/react";
import { useMemo } from "react";
import type {
  IMediaRelation,
  TMediaRelationType,
} from "../api/use-search-media";

interface IHintSource {
  id: number;
  relations: IMediaRelation[];
}

export interface IRelationHint {
  /** The hint points at a title the user already has in their list. */
  isInList: boolean;
  text: string;
}

const RELATION_PRIORITY: TMediaRelationType[] = ["PREQUEL", "SEQUEL", "PARENT"];

const RELATION_TEXT: Record<TMediaRelationType, (name: string) => string> = {
  PREQUEL: (name) => `Продовження «${name}»`,
  SEQUEL: (name) => `Приквел до «${name}»`,
  PARENT: (name) => `Відгалуження від «${name}»`,
};

/**
 * For every found title, one line on how it is tied to the user's list or to
 * the other results: already in the list, a sequel of a listed title, and so on.
 */
export const useRelationHints = (items: IHintSource[]) => {
  const mediaApiIds = useMemo(
    () =>
      [
        ...new Set(
          items.flatMap((item) => [
            item.id,
            ...item.relations.map((relation) => relation.id),
          ])
        ),
      ]
        .sort((a, b) => a - b)
        .map(String),
    [items]
  );

  const listItems = useQuery(
    api.lists.getListItemsByMediaIds,
    mediaApiIds.length > 0 ? { mediaApiIds } : "skip"
  );

  return useMemo(() => {
    const inList = new Set(listItems?.map((item) => Number(item.mediaApiId)));
    const inResults = new Set(items.map((item) => item.id));
    const hints = new Map<number, IRelationHint>();

    for (const item of items) {
      if (inList.has(item.id)) {
        hints.set(item.id, { text: "Вже у твоєму списку", isInList: true });
        continue;
      }

      const [relation] = item.relations
        .filter(({ id }) => inList.has(id) || inResults.has(id))
        .sort(
          (a, b) =>
            Number(inList.has(b.id)) - Number(inList.has(a.id)) ||
            RELATION_PRIORITY.indexOf(a.type) -
              RELATION_PRIORITY.indexOf(b.type)
        );

      if (relation) {
        const isInList = inList.has(relation.id);
        const text = RELATION_TEXT[relation.type](relation.name);

        hints.set(item.id, {
          text: isInList ? `${text} · у списку` : text,
          isInList,
        });
      }
    }

    return hints;
  }, [items, listItems]);
};
