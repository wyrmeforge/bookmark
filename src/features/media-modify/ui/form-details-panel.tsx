import { X } from "lucide-react";
import { FormTextarea } from "@/shared/ui/form-textarea";
import { FormProgressSection } from "./form-progress-section";
import { FormRatePicker } from "./form-rate-picker";
import { PanelSectionTitle } from "./panel-section-title";

interface IFormDetailsPanelProps {
  animeEpisodes?: number;
  isRateClearable: boolean;
  onClose: () => void;
}

/** The second column of the form: rate, progress and a note. */
export const FormDetailsPanel = ({
  animeEpisodes,
  isRateClearable,
  onClose,
}: IFormDetailsPanelProps) => (
  <aside
    aria-label="Деталі"
    className="bg-background animate-in fade-in slide-in-from-left-4 flex shrink-0 flex-col rounded-lg border shadow-lg duration-200 md:max-h-[90vh] md:w-96 md:overflow-y-auto"
  >
    <div className="flex items-center justify-between border-b px-4 py-3">
      <h3 className="font-semibold">Деталі</h3>
      <button
        aria-label="Сховати деталі"
        className="text-muted-foreground hover:text-foreground hover:bg-muted rounded-md p-1.5 transition-colors"
        onClick={onClose}
        title="Сховати деталі"
        type="button"
      >
        <X size={16} />
      </button>
    </div>
    <div className="flex flex-1 flex-col divide-y">
      <div className="p-4">
        <FormRatePicker clearable={isRateClearable} />
      </div>
      <div className="p-4">
        <FormProgressSection animeEpisodes={animeEpisodes} />
      </div>
      <section className="flex flex-1 flex-col gap-3 p-4 [&_textarea]:flex-1 [&>div]:flex-1">
        <PanelSectionTitle>Нотатка</PanelSectionTitle>
        <FormTextarea
          className="min-h-24 resize-none"
          name="comment"
          placeholder="Враження, де зупинився…"
        />
      </section>
    </div>
  </aside>
);
