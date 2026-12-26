// Core 2 custom-flow API; Clerk 7 keeps it under /legacy

import { isClerkAPIResponseError } from "@clerk/nextjs/errors";
import { useSignIn } from "@clerk/nextjs/legacy";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Routes } from "@/shared/enums/routes";
import { SIGN_IN_ERROR_MESSAGES } from "../config/sign-in";
import type { SignInFormValues } from "../model/schema/sign-in";
import type { UseLoginReturn } from "../model/types/sign-in";

const getErrorMessage = (code?: string) =>
  SIGN_IN_ERROR_MESSAGES[code ?? ""] ?? "Сталася помилка. Спробуйте ще раз.";

export const useLogin = (): UseLoginReturn => {
  const { isLoaded, signIn, setActive } = useSignIn();
  const router = useRouter();

  const loginWithCredentials = async ({
    email,
    password,
  }: SignInFormValues) => {
    if (!(isLoaded && signIn)) {
      return;
    }

    try {
      const signInAttempt = await signIn.create({
        identifier: email,
        password,
      });

      if (signInAttempt.status === "complete") {
        await setActive({ session: signInAttempt.createdSessionId });

        router.push(Routes.Home);
      } else {
        console.error("Unexpected sign-in response:", signInAttempt);
      }
    } catch (err) {
      if (isClerkAPIResponseError(err)) {
        const errorCode = err.errors?.[0]?.code;
        toast.error(getErrorMessage(errorCode));
      }

      console.error("Sign-in error:", JSON.stringify(err, null, 2));
    }
  };

  const loginWithGoogle = () => {
    if (!signIn) {
      return;
    }

    return signIn.authenticateWithRedirect({
      strategy: "oauth_google",
      redirectUrl: Routes.SsoCallback,
      redirectUrlComplete: Routes.Home,
    });
  };

  return { loginWithCredentials, loginWithGoogle };
};
