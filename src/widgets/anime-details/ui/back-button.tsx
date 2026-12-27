"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { Routes } from "@/shared/config";

interface NavigationLike {
  canGoBack: boolean;
}

/**
 * Whether the previous page in this tab is one of this site's. The
 * Navigation API knows that exactly: it counts only this site's entries.
 * Without it, a page reached from this site carries it as the referrer.
 */
const canGoBackInApp = () => {
  const { navigation } = window as Window & { navigation?: NavigationLike };
  if (navigation) {
    return navigation.canGoBack;
  }
  try {
    return new URL(document.referrer).origin === window.location.origin;
  } catch {
    return false;
  }
};

/**
 * Back to the page the user came from on this site; a page opened straight
 * from a link or another site has none, so it goes to the lists instead.
 */
export const BackButton = () => {
  const router = useRouter();

  return (
    <button
      aria-label="Назад"
      className="flex size-10 shrink-0 cursor-pointer items-center justify-center self-start rounded-full border border-white/15 bg-black/50 text-white shadow-lg backdrop-blur-md transition-colors hover:border-white hover:bg-black/70 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-hidden"
      onClick={() => {
        if (canGoBackInApp()) {
          router.back();
        } else {
          router.push(Routes.Lists);
        }
      }}
      title="Назад"
      type="button"
    >
      <ArrowLeft className="size-5" />
    </button>
  );
};
