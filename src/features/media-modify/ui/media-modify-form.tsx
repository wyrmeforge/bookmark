import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { cn } from "@/shared/lib/utils";
import { DialogContent } from "@/shared/ui/dialog";
import { Form } from "@/shared/ui/form";
import { useMediaBanner } from "../api/use-media-banner";
import { closeMediaDialog } from "../model/media-dialog";
import type { TMediaModifyFormValues } from "../model/schema";
import { formDefaultValues, ModifyFormSchema } from "../model/schema";
import { useAutoFillCounts } from "../model/use-autofill-counts";
import { FormDetailsPanel } from "./form-details-panel";
import {
  FormEditableTitle,
  KEEP_DIALOG_ON_ESCAPE,
} from "./form-editable-title";
import { FormFavoriteToggle } from "./form-favorite-toggle";
import { ADD_ANOTHER_ACTION, FormFooter } from "./form-footer";
import { MediaModifyFormHeader } from "./form-header";
import { FormSearch } from "./form-search";
import { FormStatusPicker } from "./form-status-picker";
import { UnsavedChangesDialog } from "./unsaved-changes-dialog";

export interface IMediaModifySubmitOptions {
  /** The "add another" button was pressed: keep the dialog open for the next title. */
  addAnother: boolean;
}

interface IMediaModifyFormProps {
  initialValues?: Partial<TMediaModifyFormValues>;
  onSubmit: (
    values: TMediaModifyFormValues,
    options: IMediaModifySubmitOptions
  ) => Promise<void>;
  variant: "create" | "edit";
}

/**
 * The create/edit form inside a dialog. It keeps no state across openings:
 * the dialog remounts it (see the session in model/media-dialog).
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
    formState: { isDirty, isSubmitting },
    watch,
    getValues,
    handleSubmit,
    setValue,
  } = form;

  const selectedAnime = watch("unity_info");
  const isCreateForm = variant === "create";
  // editing opens with the details shown, adding starts with them hidden
  const [showDetails, setShowDetails] = useState(!isCreateForm);

  // titles from Kitsu (before AniList) keep a Kitsu id: no AniList banner for them
  const isAniListTitle = selectedAnime.image.includes("anilist.co");
  const { bannerImage: fetchedBanner, isBannerLoading } = useMediaBanner(
    !isCreateForm && isAniListTitle && !selectedAnime.bannerImage
      ? selectedAnime.id
      : undefined
  );
  const bannerImage = selectedAnime.bannerImage || fetchedBanner;
  // no banner on AniList: the cover fills the header instead of a skeleton
  const headerImage =
    bannerImage ||
    (selectedAnime.id && !isBannerLoading ? selectedAnime.image : undefined);

  useAutoFillCounts({ watch, getValues, setValue });

  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  /** Every way out of the form comes here: with unsaved changes it asks first. */
  const requestClose = () => {
    if (isDirty) {
      setIsConfirmOpen(true);
    } else {
      closeMediaDialog();
    }
  };

  // closing or reloading the tab with unsaved changes: the browser asks
  useEffect(() => {
    if (!isDirty) {
      return;
    }
    const onBeforeUnload = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [isDirty]);

  return (
    <DialogContent
      className="top-1/2 left-1/2 block max-h-[90vh] w-[calc(100vw-2rem)] max-w-none -translate-x-1/2 -translate-y-1/2 overflow-y-auto border-0 bg-transparent p-0 shadow-none md:w-auto md:overflow-visible"
      hideCloseButton
      onEscapeKeyDown={(event) => {
        if (
          (event.target as HTMLElement | null)?.closest?.(
            `[${KEEP_DIALOG_ON_ESCAPE}]`
          )
        ) {
          event.preventDefault();
        } else if (isDirty) {
          event.preventDefault();
          setIsConfirmOpen(true);
        }
      }}
      onInteractOutside={(event) => {
        if (isDirty) {
          event.preventDefault();
          setIsConfirmOpen(true);
        }
      }}
    >
      <Form {...form}>
        <form
          className="flex flex-col gap-3 md:flex-row md:items-stretch"
          onSubmit={handleSubmit((values, event) =>
            onSubmit(values, {
              addAnother:
                (event?.nativeEvent as SubmitEvent | undefined)?.submitter
                  ?.dataset.action === ADD_ANOTHER_ACTION,
            })
          )}
        >
          <div className="relative md:w-[26rem]">
            <div className="bg-background flex flex-col overflow-hidden rounded-lg border shadow-lg md:h-full md:max-h-[90vh]">
              <MediaModifyFormHeader
                action={<FormFavoriteToggle />}
                bannerAlt={selectedAnime.name}
                bannerImage={headerImage || undefined}
                isCreate={isCreateForm}
                titleContent={
                  selectedAnime.name ? (
                    <FormEditableTitle fallback={selectedAnime.name} />
                  ) : undefined
                }
              />
              <button
                aria-label="Закрити"
                className="bg-background/60 hover:bg-background absolute top-3 right-3 rounded-full p-1.5 backdrop-blur-sm transition-colors"
                onClick={requestClose}
                type="button"
              >
                <X size={16} />
              </button>
              <div className="min-h-0 flex-1 space-y-4 p-4 md:overflow-y-auto">
                {isCreateForm && <FormSearch />}
                <FormStatusPicker />
                <button
                  aria-expanded={showDetails}
                  className="text-muted-foreground hover:text-foreground hover:bg-muted/40 flex w-full items-center gap-3 rounded-lg border border-dashed px-3 py-2.5 text-sm transition-colors md:hidden"
                  onClick={() => setShowDetails(!showDetails)}
                  type="button"
                >
                  <span className="flex-1 text-left">
                    {showDetails
                      ? "Сховати деталі"
                      : "Прогрес, оцінка, нотатка…"}
                  </span>
                  <ChevronRight
                    className={cn("shrink-0 rotate-90 transition-transform", {
                      "-rotate-90": showDetails,
                    })}
                    size={16}
                  />
                </button>
              </div>
              <FormFooter
                isCreateForm={isCreateForm}
                isSubmitting={isSubmitting}
                onCancel={requestClose}
              />
            </div>
            <button
              aria-expanded={showDetails}
              aria-label={showDetails ? "Сховати деталі" : "Показати деталі"}
              className="bg-background text-muted-foreground hover:text-foreground hover:border-foreground/30 absolute top-1/2 -right-4 z-10 hidden size-8 -translate-y-1/2 items-center justify-center rounded-full border shadow-md transition-colors md:flex"
              onClick={() => setShowDetails(!showDetails)}
              title={
                showDetails ? "Сховати деталі" : "Прогрес, оцінка, нотатка"
              }
              type="button"
            >
              {showDetails ? (
                <ChevronLeft size={16} />
              ) : (
                <ChevronRight size={16} />
              )}
            </button>
          </div>
          {showDetails && (
            <FormDetailsPanel
              animeEpisodes={selectedAnime.episodes}
              isRateClearable={isCreateForm}
              onClose={() => setShowDetails(false)}
            />
          )}
        </form>
      </Form>
      <UnsavedChangesDialog
        isCreateForm={isCreateForm}
        onDiscard={() => {
          setIsConfirmOpen(false);
          closeMediaDialog();
        }}
        onOpenChange={setIsConfirmOpen}
        open={isConfirmOpen}
      />
    </DialogContent>
  );
};
