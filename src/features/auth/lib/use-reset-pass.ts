// Core 2 custom-flow API; Clerk 7 keeps it under /legacy

import { isClerkAPIResponseError } from "@clerk/nextjs/errors";
import { useSignIn } from "@clerk/nextjs/legacy";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Routes } from "@/shared/enums/routes";
import type { ForgotPasswordFormValues } from "../model/schema/forgot-password";
import type {
  UseResetPassProps,
  UseResetPassReturn,
} from "../model/types/forgot-password";
import { RESET_STRATEGY } from "../model/types/forgot-password";

const showError = (title: string, err: unknown) => {
  const description = isClerkAPIResponseError(err)
    ? (err.errors[0]?.longMessage ?? err.errors[0]?.message)
    : undefined;
  toast.error(title, { description: description ?? "Спробуйте ще раз." });
};

export const useResetPass = ({
  setIsResetInitiated,
}: UseResetPassProps): UseResetPassReturn => {
  const router = useRouter();
  const { isLoaded, signIn, setActive } = useSignIn();

  const createAndSendResetMail = async ({
    email,
  }: ForgotPasswordFormValues) => {
    if (!(isLoaded && signIn)) {
      return;
    }

    try {
      await signIn.create({ strategy: RESET_STRATEGY, identifier: email });

      toast.success("Відправлено успішно!", {
        description: `На пошту ${email} було відправлено код для скидання паролю`,
      });
      setIsResetInitiated(true);
    } catch (err) {
      showError("Не вдалось надіслати код", err);
    }
  };

  const resetUserPassword = async ({
    verificationCode,
    password,
  }: ForgotPasswordFormValues) => {
    if (!(isLoaded && signIn)) {
      return;
    }

    try {
      const result = await signIn.attemptFirstFactor({
        strategy: RESET_STRATEGY,
        code: verificationCode,
        password,
      });

      if (result.status !== "complete") {
        // e.g. "needs_second_factor" when 2FA is on; not supported here
        toast.error("Не вдалось змінити пароль", {
          description: "Потрібен додатковий крок підтвердження.",
        });
        return;
      }

      // the reset signs the user in, so go straight to the app
      await setActive({ session: result.createdSessionId });
      toast.success("Пароль змінено успішно!");
      router.push(Routes.Home);
    } catch (err) {
      showError("Не вдалось змінити пароль", err);
    }
  };

  return { createAndSendResetMail, resetUserPassword };
};
