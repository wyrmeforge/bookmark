import type { IListItem } from "@/entities/media";

export type TListEntry =
  | { kind: "single"; item: IListItem }
  | {
      kind: "franchise";
      /** The first of them in the list's order: the card shown while folded. */
      lead: IListItem;
      /** Every title of the franchise, oldest first. */
      items: IListItem[];
    };

/**
 * One entry per item of a page from getList: the server already folded each
 * franchise into its first title, which carries the others in groupItems.
 */
export const toListEntries = (
  list: (IListItem & { groupItems?: IListItem[] })[]
): TListEntry[] =>
  list.map((item) => {
    if (!item.groupItems || item.groupItems.length < 2) {
      // the same object, so its memoised card is not rerendered
      return { kind: "single", item };
    }
    const { groupItems, ...lead } = item;
    return {
      kind: "franchise",
      lead: groupItems.find(({ _id }) => _id === lead._id) ?? lead,
      items: groupItems,
    };
  });
