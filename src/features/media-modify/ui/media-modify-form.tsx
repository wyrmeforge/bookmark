import { zodResolver } from "@hookform/resolvers/zod";
import { HeartIcon } from "lucide-react";
import { useForm } from "react-hook-form";
import { MEDIA_STATUS_OPTIONS } from "@/shared/config/media-filters";
import { DialogContent } from "@/shared/ui/dialog";
import { Form } from "@/shared/ui/form";
import { FormCheckbox } from "@/shared/ui/form-checkbox";
import { FormInput } from "@/shared/ui/form-input";
import { FormSelect } from "@/shared/ui/form-select";
import { FormTextarea } from "@/shared/ui/form-textarea";
import type { TMediaModifyFormValues } from "../model/helpers";
import { formDefaultValues, ModifyFormSchema } from "../model/helpers";
import { useAutoFillCounts } from "../model/hooks/use-autofill-counts";
import { FormFooter } from "./components/form-footer";
import { MediaModifyFormHeader } from "./components/form-header";
import { FormSearch } from "./components/form-search";
import { FormStatsSection } from "./components/form-stats-section";

const STATUS_SELECT_ITEMS = MEDIA_STATUS_OPTIONS.map(({ key, label }) => ({
  value: key,
  label,
}));

interface IMediaModifyFormProps {
  initialValues?: Partial<TMediaModifyFormValues>;
  onSubmit: (values: TMediaModifyFormValues) => Promise<void>;
  variant: "create" | "edit";
}

/**
 * The create/edit form inside a dialog. It keeps no state across openings:
 * the dialog remounts it (see mediaDialog.session in app state).
 */
export const MediaModifyForm = ({
  onSubmit,
  variant,
  initialValues,
}: IMediaModifyFormProps) => {
  const form = useForm<TMediaModifyFormValues>({
    resolver: zodResolver(ModifyFormSchema),
    defaultValues: { ...formDefaultValues, ...initialValues },
    mode: "onChange",
  });

  const {
    formState: { isSubmitting },
    watch,
    getValues,
    handleSubmit,
    setValue,
  } = form;

  const [isFavorite, selectedAnime] = watch(["isFavorite", "unity_info"]);
  const isCreateForm = variant === "create";

  useAutoFillCounts({ watch, getValues, setValue });

  return (
    <DialogContent className="top-1/2 left-1/2 max-h-[90vh] w-full max-w-2xl -translate-x-1/2 -translate-y-1/2 overflow-hidden p-0">
      <MediaModifyFormHeader
        bannerAlt={selectedAnime.name}
        bannerImage={selectedAnime.bannerImage}
        isCreate={isCreateForm}
      />
      <Form {...form}>
        <form
          className="flex h-full min-h-0 w-full flex-col"
          onSubmit={handleSubmit(onSubmit)}
        >
          <div className="min-h-0 flex-1 space-y-6 overflow-y-auto p-4">
            {isCreateForm && <FormSearch />}
            <FormSelect
              items={STATUS_SELECT_ITEMS}
              label="Статус"
              name="status"
            />
            <div className="bg-muted/30 hover:bg-muted space-y-3 rounded-lg p-4 transition-all">
              <FormInput
                label="Власна назва"
                name="name"
                placeholder="Введіть назву українською"
              />
              <FormInput
                label="Де дивлюсь?"
                name="website"
                placeholder="Введіть посилання на сайт"
              />
            </div>
            <FormStatsSection animeEpisodes={selectedAnime.episodes} />
            <div className="bg-muted/30 hover:bg-muted space-y-3 rounded-lg p-4 transition-all">
              <FormCheckbox
                checkedIcon={<HeartIcon fill="red" />}
                label={
                  isFavorite ? "Видалити з улюблених" : "Додати до улюблених"
                }
                name="isFavorite"
                noThumbAnimation
                uncheckedIcon={<HeartIcon />}
              />
              <FormTextarea name="comment" placeholder="Нотатка" />
            </div>
          </div>
          <FormFooter isCreateForm={isCreateForm} isSubmitting={isSubmitting} />
        </form>
      </Form>
    </DialogContent>
  );
};
