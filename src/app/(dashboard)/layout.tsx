"use client";

import type { PropsWithChildren } from "react";
import { useStoreUser } from "@/entities/user";
import { MediaDialogs, useCreateShortcut } from "@/features/media-modify";
import { Loader } from "@/shared/ui/loader";
import { Header } from "@/widgets/header";

const DashboardLayout = ({ children }: PropsWithChildren) => {
  const { isLoading, isAuthenticated } = useStoreUser();
  useCreateShortcut();

  if (isLoading || !isAuthenticated) {
    return <Loader />;
  }

  return (
    <div className="relative flex h-dvh flex-col overflow-hidden">
      <Header />
      <main className="flex min-h-0 w-full flex-1 flex-col px-2 md:px-20">
        {children}
      </main>
      <MediaDialogs />
    </div>
  );
};

export default DashboardLayout;
