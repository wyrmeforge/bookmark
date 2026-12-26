import { AuthenticateWithRedirectCallback } from "@clerk/nextjs";
import { Routes } from "@/shared/enums/routes";
import { Loader } from "@/shared/ui/loader";

/** Where Google OAuth returns to; Clerk finishes sign-in or sign-up here. */
const SsoCallbackPage = () => (
  <>
    <Loader />
    <AuthenticateWithRedirectCallback
      signInFallbackRedirectUrl={Routes.Home}
      signInUrl={Routes.SignIn}
      signUpFallbackRedirectUrl={Routes.Home}
      signUpUrl={Routes.SignUp}
    />
  </>
);

export default SsoCallbackPage;
