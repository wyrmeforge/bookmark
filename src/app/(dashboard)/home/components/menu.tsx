"use client";

import { UserButton } from "@clerk/nextjs";
import clsx from "clsx";
import { Home, PlusIcon, WebhookIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MediaSearch } from "@/features/media-search/ui";
import { Routes } from "@/shared/enums/routes";
import { useAppState } from "@/shared/lib/app-state-provider";
import { Button } from "@/shared/ui/button";

const navItems = [{ icon: Home, label: "Головна", href: Routes.Home }];

export default function MinimalNav() {
  const pathname = usePathname();
  const { openCreate } = useAppState();

  return (
    <div className="fixed bottom-4 left-1/2 z-40 flex -translate-x-1/2 items-center gap-1 md:relative md:top-4 md:bottom-[unset] md:w-full md:justify-between md:gap-4 md:px-20 md:pb-4">
      <div className="md:w-[310px]">
        <div className="flex h-14 w-fit items-center gap-4 rounded-full border border-white/10 bg-black/70 p-2 px-4 shadow-xl backdrop-blur-md">
          <div className="flex flex-row items-center gap-2">
            <WebhookIcon className="h-6 w-6" />
            <p className="hidden text-sm font-bold md:block">YOOKOSO</p>
          </div>
          <UserButton />
        </div>
      </div>
      <nav className="hidden justify-center md:flex">
        <div className="flex items-center gap-1 rounded-full border border-white/10 bg-black/70 p-2 shadow-xl backdrop-blur-md md:gap-4">
          {navItems.map(({ href, icon: Icon, label }) => {
            const isActive = pathname === href;
            return (
              <Button
                asChild
                className={clsx(
                  "relative flex items-center gap-2 rounded-full px-4 py-2 transition-all duration-200",
                  isActive
                    ? "scale-105 bg-white text-black shadow-md"
                    : "text-gray-400 hover:text-white"
                )}
                key={href}
                variant="ghost"
              >
                <Link aria-label={label} href={href}>
                  <Icon size={18} />
                  {isActive && <span className="text-sm">{label}</span>}
                </Link>
              </Button>
            );
          })}
        </div>
      </nav>
      <div className="flex flex-row items-center gap-2 rounded-full border border-white/10 bg-black/70 p-2 shadow-xl backdrop-blur-md">
        <MediaSearch />
        <Button
          aria-label="Додати аніме"
          className="relative flex items-center gap-2 rounded-full px-4 py-2 transition-all duration-200"
          onClick={() => openCreate()}
        >
          <PlusIcon size={20} />
          <span className="hidden text-sm md:block">Додати</span>
          <kbd className="ml-auto hidden rounded border px-1 text-xs sm:inline-block">
            Ctrl+D
          </kbd>
        </Button>
      </div>
    </div>
  );
}
