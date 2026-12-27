import {
  isClerkAPIResponseError,
  isReverificationCancelledError,
} from "@clerk/nextjs/errors";
import { toast } from "sonner";

const FALLBACK = "Сталася помилка. Спробуйте ще раз.";

/** Clerk's own long message says what was wrong, so it goes under our title. */
export const toastClerkError = (err: unknown, title = FALLBACK) => {
  // The user closed the identity check: nothing went wrong.
  if (isReverificationCancelledError(err)) {
    return;
  }

  const description = isClerkAPIResponseError(err)
    ? (err.errors[0]?.longMessage ?? err.errors[0]?.message)
    : undefined;

  toast.error(title, { description });
  console.error(title, err);
};
