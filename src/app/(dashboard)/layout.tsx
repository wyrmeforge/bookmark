"use client";

import type { PropsWithChildren } from "react";
import { useStoreUser } from "@/features/auth";
import {
  CreateMediaDialog,
  EditMediaDialog,
  useCreateShortcut,
} from "@/features/media-modify";
import { Loader } from "@/shared/ui/loader";
import { Header } from "@/widgets/header";

const DashboardLayout = ({ children }: PropsWithChildren) => {
  const { isLoading, isAuthenticated } = useStoreUser();
  useCreateShortcut();

  if (isLoading || !isAuthenticated) {
    return <Loader />;
  }

  return (
    <div className="relative flex h-dvh flex-col overflow-x-hidden">
      <Header />
      <main className="w-full flex-1 px-2 md:px-20">{children}</main>
      <CreateMediaDialog />
      <EditMediaDialog />
    </div>
  );
};

export default DashboardLayout;
