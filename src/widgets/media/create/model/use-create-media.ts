import { api } from "@convex/api";
import { useMutation } from "convex/react";
import { useCallback } from "react";
import { toast } from "sonner";
import type { TMediaModifyFormValues } from "@/features/media-modify/model/helpers";
import { mapCreateMediaPayload } from "./create-media.mapper";

const FAILED = "Не вдалось додати!";

/** Returns true when the title was added. */
export const useCreateMedia = () => {
  const createListItem = useMutation(api.lists.createListItem);

  return useCallback(
    async (formData: TMediaModifyFormValues): Promise<boolean> => {
      const payload = mapCreateMediaPayload(formData);

      try {
        const response = await createListItem(payload);

        if (response.success) {
          toast.success("Успішно додано!", { description: payload.name });
          return true;
        }

        toast.error(FAILED, {
          description:
            response.error === "ITEM_ALREADY_EXISTS"
              ? "Це аніме вже є у вашому списку."
              : "Сталася невідома помилка.",
        });
      } catch (error) {
        toast.error(FAILED, {
          description:
            error instanceof Error
              ? error.message
              : "Сталася невідома помилка.",
        });
      }
      return false;
    },
    [createListItem]
  );
};
