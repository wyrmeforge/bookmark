"use client";

import { api } from "@convex/api";
import { useQuery } from "convex/react";
import { useCallback, useState } from "react";
import { StorageKeys } from "@/shared/enums/storage";
import { useAppState } from "@/shared/lib/app-state-provider";
import { useDebounce } from "@/shared/lib/hooks/user-debounce";
import type { RecentItem, UseMediaSearchReturn } from "./types";
import { useOpenShortcut } from "./use-open-shortcut";

const RECENT_LIMIT = 5;

const readRecent = (): RecentItem[] => {
  if (typeof window === "undefined") {
    return [];
  }
  try {
    const stored = localStorage.getItem(StorageKeys.RecentSearchItem);
    const parsed: unknown = stored ? JSON.parse(stored) : [];
    return Array.isArray(parsed)
      ? parsed.map(({ _id, name, image }) => ({ _id, name, image }))
      : [];
  } catch {
    return [];
  }
};

const writeRecent = (items: RecentItem[]) => {
  try {
    localStorage.setItem(StorageKeys.RecentSearchItem, JSON.stringify(items));
  } catch {
    // storage can be unavailable (private mode); recents just won't persist
  }
};

export const useMediaSearch = (): UseMediaSearchReturn => {
  const { openEdit, openCreate } = useAppState();
  const [searchValue, setSearchValue] = useState("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [recent, setRecent] = useState<RecentItem[]>(readRecent);
  const debouncedValue = useDebounce(searchValue, 300);

  // undefined while loading, and while skipped for an empty input
  const results = useQuery(
    api.lists.searchMedia,
    debouncedValue ? { value: debouncedValue } : "skip"
  );

  const closeSearch = useCallback(() => {
    setIsSearchOpen(false);
    setSearchValue("");
  }, []);

  const openItem = useCallback(
    ({ _id, name, image }: RecentItem) => {
      setRecent((prev) => {
        const updated = [
          { _id, name, image },
          ...prev.filter((item) => item._id !== _id),
        ].slice(0, RECENT_LIMIT);
        writeRecent(updated);
        return updated;
      });
      closeSearch();
      openEdit(_id);
    },
    [closeSearch, openEdit]
  );

  const openCreateFromSearch = useCallback(() => {
    closeSearch();
    openCreate();
  }, [closeSearch, openCreate]);

  const toggleSearch = useCallback(() => setIsSearchOpen((open) => !open), []);
  useOpenShortcut(toggleSearch);

  const hasSearchInput = Boolean(debouncedValue);
  const isLoading = hasSearchInput && results === undefined;
  const hasResults = results !== undefined && results.length > 0;

  return {
    searchValue,
    setSearchValue,
    results: results ?? [],
    recent,
    openItem,
    openCreateFromSearch,
    isSearchOpen,
    setIsSearchOpen: (open) => (open ? setIsSearchOpen(true) : closeSearch()),
    isLoading,
    isResultsEmpty: hasSearchInput && results !== undefined && !hasResults,
    isInitEmpty: !(hasSearchInput || recent.length > 0),
    showRecentItems: !hasSearchInput && recent.length > 0,
    showResults: hasResults,
  };
};
