import { PencilIcon } from "lucide-react";
import { useState } from "react";
import { useController, useFormContext } from "react-hook-form";
import { DialogTitle } from "@/shared/ui/dialog";
import type { TMediaModifyFormValues } from "../model/schema";

/** Marks an element whose Escape must not close the dialog. */
export const KEEP_DIALOG_ON_ESCAPE = "data-keep-dialog-on-escape";

interface IFormEditableTitleProps {
  /** Shown while the list name is empty: the catalog name. */
  fallback: string;
}

/**
 * The dialog title, which is also the list name: a click turns it into an
 * input. Enter or a click outside keeps the change, Escape drops it; an empty
 * name falls back to the catalog name.
 */
export const FormEditableTitle = ({ fallback }: IFormEditableTitleProps) => {
  const { control } = useFormContext<TMediaModifyFormValues>();
  const { field } = useController({ control, name: "name" });
  const [draft, setDraft] = useState<string | null>(null);
  const shown = field.value?.trim() || fallback;

  const commit = () => {
    if (draft !== null) {
      field.onChange(draft.trim());
      setDraft(null);
    }
  };

  if (draft !== null) {
    return (
      <>
        <DialogTitle className="sr-only">{shown}</DialogTitle>
        <input
          aria-label="Назва у списку"
          autoFocus
          className="bg-background/60 focus:border-primary/60 -mx-2 w-[calc(100%+1rem)] rounded-md border border-white/15 px-2 py-1 text-lg font-semibold outline-hidden backdrop-blur-md"
          onBlur={commit}
          onChange={(event) => setDraft(event.target.value)}
          onFocus={(event) => event.target.select()}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              commit();
            } else if (event.key === "Escape") {
              event.preventDefault();
              setDraft(null);
            }
          }}
          placeholder={fallback}
          type="text"
          value={draft}
          {...{ [KEEP_DIALOG_ON_ESCAPE]: "" }}
        />
      </>
    );
  }

  return (
    <button
      className="group hover:bg-background/40 -mx-2 flex max-w-[calc(100%+1rem)] items-start gap-2 rounded-md px-2 py-1 text-left transition-colors"
      onClick={() => setDraft(shown)}
      title="Змінити назву у списку"
      type="button"
    >
      <DialogTitle asChild>
        <span className="line-clamp-2 text-lg leading-snug font-semibold">
          {shown}
        </span>
      </DialogTitle>
      <PencilIcon
        className="text-muted-foreground mt-1.5 shrink-0 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
        size={14}
      />
    </button>
  );
};
