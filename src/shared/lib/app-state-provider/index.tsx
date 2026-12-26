"use client";

import type { PropsWithChildren } from "react";
import { createContext, useContext, useMemo, useReducer } from "react";
import type { IAppStateContextProps } from "./types";
import { appStateReducer, createInitialState, storeFilter } from "./utils";

const AppStateContext = createContext<IAppStateContextProps | undefined>(
  undefined
);

const AppStateProvider = ({ children }: PropsWithChildren) => {
  const [state, dispatch] = useReducer(
    appStateReducer,
    undefined,
    createInitialState
  );

  const actions = useMemo(
    () => ({
      updateFilter: (filter: IAppStateContextProps["currentFilter"]) => {
        storeFilter(filter);
        dispatch({ type: "UPDATE_FILTER", payload: filter });
      },
      openCreate: (
        initialStatus?: Parameters<IAppStateContextProps["openCreate"]>[0]
      ) => dispatch({ type: "OPEN_CREATE", payload: initialStatus }),
      openEdit: (itemId: Parameters<IAppStateContextProps["openEdit"]>[0]) =>
        dispatch({ type: "OPEN_EDIT", payload: itemId }),
      toggleCreate: () => dispatch({ type: "TOGGLE_CREATE" }),
      closeMediaDialog: () => dispatch({ type: "CLOSE_MEDIA_DIALOG" }),
    }),
    []
  );

  const contextValue = useMemo(
    () => ({ ...state, ...actions }),
    [state, actions]
  );

  return (
    <AppStateContext.Provider value={contextValue}>
      {children}
    </AppStateContext.Provider>
  );
};

export { AppStateProvider };

export const useAppState = () => {
  const ctx = useContext(AppStateContext);
  if (!ctx) {
    throw new Error("useAppState must be used within AppStateProvider");
  }
  return ctx;
};
