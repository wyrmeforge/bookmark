"use client";

import { DownloadIcon, Loader2Icon, UploadIcon } from "lucide-react";
import type { ChangeEvent } from "react";
import { useRef } from "react";
import { MEDIA_STATUS_OPTIONS } from "@/entities/media";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import { Section } from "@/shared/ui/section";
import { useExportList } from "../model/use-export-list";
import type { IImportPreview, IImportResult } from "../model/use-import-list";
import { useImportList } from "../model/use-import-list";

const TitleList = ({ label, titles }: { label: string; titles: string[] }) => {
  if (!titles.length) {
    return null;
  }
  return (
    <details className="text-sm">
      <summary className="text-muted-foreground cursor-pointer">
        {label}: {titles.length}
      </summary>
      <ul className="scrollbar-fancy mt-2 max-h-48 list-disc overflow-y-auto pl-5">
        {titles.map((title, index) => (
          <li key={`${title}-${index}`}>{title || "Без назви"}</li>
        ))}
      </ul>
    </details>
  );
};

const PreviewPanel = ({
  preview,
  isImporting,
  onCancel,
  onConfirm,
}: {
  isImporting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  preview: IImportPreview;
}) => (
  <div className="flex flex-col gap-3 rounded-lg border border-white/10 p-4">
    <p className="text-sm">
      <span className="font-medium">{preview.fileName}</span> · тайтлів:{" "}
      {preview.entries.length}
    </p>
    <div className="flex flex-wrap gap-2">
      {MEDIA_STATUS_OPTIONS.map(({ key, label, icon: Icon, color }) => {
        const count = preview.entries.filter((e) => e.status === key).length;
        return count ? (
          <span
            className="flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1 text-xs"
            key={key}
          >
            <Icon className={cn("size-3.5", color.icon)} />
            {label}: {count}
          </span>
        ) : null;
      })}
    </div>
    <TitleList
      label="Пропущено через невідомий статус"
      titles={preview.unknownStatus}
    />
    <p className="text-muted-foreground text-xs">
      Тайтли, які вже є у списку, не зміняться. Дати перегляду не переносяться.
    </p>
    <div className="flex flex-wrap justify-end gap-2">
      <Button disabled={isImporting} onClick={onCancel} variant="outline">
        Скасувати
      </Button>
      <Button disabled={isImporting} onClick={onConfirm}>
        {isImporting ? (
          <Loader2Icon className="animate-spin" />
        ) : (
          <UploadIcon />
        )}
        {isImporting ? "Шукаю тайтли на AniList…" : "Імпортувати"}
      </Button>
    </div>
  </div>
);

const ResultPanel = ({ result }: { result: IImportResult }) => (
  <div className="flex flex-col gap-2 rounded-lg border border-white/10 p-4">
    <p className="text-sm">
      Додано: <span className="font-medium">{result.added}</span> · вже були у
      списку: {result.skipped.length} · не знайдено: {result.notFound.length}
    </p>
    <TitleList label="Вже були у списку" titles={result.skipped} />
    <TitleList
      label="Не знайдено на AniList (додайте вручну)"
      titles={result.notFound}
    />
  </div>
);

export const ListTransferSection = () => {
  const inputRef = useRef<HTMLInputElement>(null);
  const { handleExport, isExporting } = useExportList();
  const { cancel, confirm, isImporting, preview, result, selectFile } =
    useImportList();

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) {
      selectFile(file);
    }
  };

  return (
    <Section
      description="XML у форматі MyAnimeList"
      title="Імпорт та експорт списку"
    >
      <div className="flex flex-wrap gap-2">
        <input
          accept=".xml,application/xml,text/xml"
          className="hidden"
          onChange={handleFileChange}
          ref={inputRef}
          type="file"
        />
        <Button
          disabled={isImporting}
          onClick={() => inputRef.current?.click()}
          variant="outline"
        >
          <UploadIcon />
          Імпортувати з файлу
        </Button>
        <Button disabled={isExporting} onClick={handleExport} variant="outline">
          {isExporting ? (
            <Loader2Icon className="animate-spin" />
          ) : (
            <DownloadIcon />
          )}
          Експортувати у XML
        </Button>
      </div>
      {preview && (
        <PreviewPanel
          isImporting={isImporting}
          onCancel={cancel}
          onConfirm={confirm}
          preview={preview}
        />
      )}
      {result && <ResultPanel result={result} />}
    </Section>
  );
};
