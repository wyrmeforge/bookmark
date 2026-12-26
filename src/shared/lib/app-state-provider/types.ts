import type {
  IListItem,
  TMediaFilter,
} from "@/entities/media/model/convex/constants";

export interface IAppState {
  currentFilter: TMediaFilter;
  isCreateSheetOpen: boolean;
  list: IListItem[] | null;
}

export interface IAppStateContextProps extends IAppState {
  toggleCreateSheet: () => void;
  updateFilter: (filter: TMediaFilter) => void;
  updateList: (list: IListItem[] | null) => void;
}

export type AppStateAction =
  | { type: "UPDATE_FILTER"; payload: TMediaFilter }
  | { type: "UPDATE_LIST"; payload: IListItem[] | null }
  | { type: "TOGGLE_CREATE_SHEET"; payload: boolean };
