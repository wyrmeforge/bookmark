// Core 2 custom-flow API; Clerk 7 keeps it under /legacy

import { isClerkAPIResponseError } from "@clerk/nextjs/errors";
import { useSignUp } from "@clerk/nextjs/legacy";
import { toast } from "sonner";
import { Routes } from "@/shared/enums/routes";
import { SIGN_UP_ERROR_MESSAGES } from "../config/sign-up";
import type { SignUpFormValues } from "../model/schema/sign-up";
import type {
  ISignUpStepProps,
  UseRegistrationReturn,
} from "../model/types/sign-up";
import { SignUpFlowSteps } from "../model/types/sign-up";

const getErrorMessage = (code?: string) =>
  SIGN_UP_ERROR_MESSAGES[code ?? ""] ?? "Сталася помилка. Спробуйте ще раз.";

export const useRegistration = ({
  setFlowStep,
}: ISignUpStepProps): UseRegistrationReturn => {
  const { isLoaded, signUp } = useSignUp();

  const handleError = (err: unknown) => {
    const isClerkError = isClerkAPIResponseError(err);

    if (!isClerkError) {
      console.error("Register error:", JSON.stringify(err, null, 2));
      return;
    }

    const errorCode = err.errors?.[0]?.code;

    toast.error(getErrorMessage(errorCode));
  };

  const registerWithCredentials = async ({
    email,
    password,
    username,
  }: SignUpFormValues) => {
    if (!(isLoaded && signUp)) {
      return;
    }

    try {
      await signUp.create({
        emailAddress: email,
        password,
        username,
      });

      await signUp.prepareEmailAddressVerification({
        strategy: "email_code",
      });

      setFlowStep(SignUpFlowSteps.Verification);
    } catch (err) {
      handleError(err);
    }
  };

  const registerWithGoogle = () => {
    if (!(isLoaded && signUp)) {
      return;
    }

    return signUp.authenticateWithRedirect({
      strategy: "oauth_google",
      redirectUrl: Routes.SsoCallback,
      redirectUrlComplete: Routes.Home,
    });
  };

  return {
    registerWithCredentials,
    registerWithGoogle,
  };
};
