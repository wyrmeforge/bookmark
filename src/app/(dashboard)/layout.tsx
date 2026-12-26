"use client";

import type { PropsWithChildren } from "react";
import { useStoreUser } from "@/shared/lib/auth/use-store-user";
import { useCreateMediaShortcut } from "@/shared/lib/hooks/use-create-media-shortcut";
import { Loader } from "@/shared/ui/loader";
import { CreateMediaDialog } from "@/widgets/media/create/create-media-dialog";
import { EditMediaDialog } from "@/widgets/media/edit/edit-media-dialog";
import MinimalNav from "./home/components/menu";

const DashboardLayout = ({ children }: PropsWithChildren) => {
  const { isLoading, isAuthenticated } = useStoreUser();
  useCreateMediaShortcut();

  if (isLoading || !isAuthenticated) {
    return <Loader />;
  }

  return (
    <div className="relative flex h-dvh flex-col overflow-x-hidden">
      <MinimalNav />
      <main className="w-full flex-1 px-2 md:px-20">{children}</main>
      <CreateMediaDialog />
      <EditMediaDialog />
    </div>
  );
};

export default DashboardLayout;
