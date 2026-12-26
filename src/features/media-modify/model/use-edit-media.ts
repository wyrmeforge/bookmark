import { api } from "@convex/api";
import { useMutation } from "convex/react";
import { useCallback } from "react";
import { toast } from "sonner";
import type { TMediaId } from "@/entities/media";
import { mapEditMediaPayload } from "./edit-media.mapper";
import type { TMediaModifyFormValues } from "./schema";

const FAILED = "Не вдалось змінити!";

/** Returns true when the changes were saved. */
export const useEditMedia = () => {
  const updateListItem = useMutation(api.lists.updateListItem);

  return useCallback(
    async (id: TMediaId, data: TMediaModifyFormValues): Promise<boolean> => {
      try {
        const response = await updateListItem({
          id,
          newData: mapEditMediaPayload(data),
        });

        if (response.success) {
          toast.success("Успішно змінено!");
          return true;
        }
        toast.error(FAILED, { description: "Немає змін для збереження." });
      } catch {
        toast.error(FAILED, { description: "Щось пішло не так." });
      }
      return false;
    },
    [updateListItem]
  );
};
