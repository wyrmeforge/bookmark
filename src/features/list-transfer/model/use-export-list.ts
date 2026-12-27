import { useUser } from "@clerk/nextjs";
import { api } from "@convex/api";
import { useAction } from "convex/react";
import { useCallback, useState } from "react";
import { toast } from "sonner";
import { buildMalXml } from "./mal-xml";

const downloadFile = (content: string, fileName: string) => {
  const url = URL.createObjectURL(
    new Blob([content], { type: "application/xml" })
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
};

export const useExportList = () => {
  const exportList = useAction(api.list_transfer.exportList);
  const { user } = useUser();
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = useCallback(async () => {
    setIsExporting(true);
    try {
      const entries = await exportList();
      const userName = user?.username ?? user?.firstName ?? "yookoso";
      const date = new Date().toISOString().slice(0, 10);

      downloadFile(
        buildMalXml(entries, userName),
        `yookoso_animelist_${date}.xml`
      );
      toast.success(`Експортовано тайтлів: ${entries.length}`);
    } catch (err) {
      toast.error("Не вдалось експортувати список", {
        description: String(err),
      });
    } finally {
      setIsExporting(false);
    }
  }, [exportList, user]);

  return { handleExport, isExporting };
};
