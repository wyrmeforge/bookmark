import { useEffect } from "react";

interface IUseMediaModifyFormLifecycleProps {
  isDialogOpen: boolean;
  isSubmitSuccessful: boolean;
  reset: () => void;
}

export function useMediaModifyFormLifecycle({
  isSubmitSuccessful,
  isDialogOpen,
  reset,
}: IUseMediaModifyFormLifecycleProps) {
  useEffect(() => {
    if (isSubmitSuccessful) {
      reset();
    }
  }, [isSubmitSuccessful, reset]);

  useEffect(() => {
    if (!isDialogOpen) {
      reset();
    }
  }, [isDialogOpen, reset]);
}
