import { api } from "@convex/api";
import { useAction } from "convex/react";
import { useCallback, useState } from "react";
import { toast } from "sonner";
import type { IImportEntry } from "./mal-xml";
import { InvalidListFileError, parseMalXml } from "./mal-xml";

export interface IImportPreview {
  entries: IImportEntry[];
  fileName: string;
  unknownStatus: string[];
}

export interface IImportResult {
  added: number;
  notFound: string[];
  skipped: string[];
}

/** Reads the chosen file into a preview, then imports it on confirmation. */
export const useImportList = () => {
  const importList = useAction(api.list_transfer.importList);
  const [preview, setPreview] = useState<IImportPreview | null>(null);
  const [result, setResult] = useState<IImportResult | null>(null);
  const [isImporting, setIsImporting] = useState(false);

  const selectFile = useCallback(async (file: File) => {
    setResult(null);
    try {
      const parsed = parseMalXml(await file.text());
      if (!parsed.entries.length) {
        toast.error("У файлі немає тайтлів");
        return;
      }
      setPreview({ ...parsed, fileName: file.name });
    } catch (err) {
      toast.error(
        err instanceof InvalidListFileError
          ? "Це не XML-файл списку у форматі MyAnimeList"
          : "Не вдалось прочитати файл"
      );
    }
  }, []);

  const cancel = useCallback(() => setPreview(null), []);

  const confirm = useCallback(async () => {
    if (!preview) {
      return;
    }
    setIsImporting(true);
    try {
      const imported = await importList({ entries: preview.entries });
      setResult(imported);
      setPreview(null);
      toast.success(`Додано тайтлів: ${imported.added}`);
    } catch (err) {
      toast.error("Не вдалось імпортувати список", {
        description: String(err),
      });
    } finally {
      setIsImporting(false);
    }
  }, [importList, preview]);

  return { cancel, confirm, isImporting, preview, result, selectFile };
};
