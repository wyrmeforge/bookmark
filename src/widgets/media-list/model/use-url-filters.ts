import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Routes } from "@/shared/config";
import { setCurrentFilter } from "./current-filter";
import { setListFilters } from "./list-filters";

/**
 * A link such as /lists?genre=Action, from a title's page, shows every tab
 * filtered to that genre or studio. The filter replaces the stored ones and
 * the address is cleaned, so reloading keeps the filter without the link.
 */
export const useUrlFilters = () => {
  const router = useRouter();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const genre = params.get("genre");
    const studio = params.get("studio");
    if (!(genre || studio)) {
      return;
    }

    setListFilters({
      genres: genre ? [genre] : undefined,
      studios: studio ? [studio] : undefined,
    });
    setCurrentFilter("all");
    router.replace(Routes.Lists, { scroll: false });
  }, [router]);
};
