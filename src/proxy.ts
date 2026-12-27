import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { Routes } from "@/shared/config";

const isProtectedRoute = createRouteMatcher([
  "/anime(.*)",
  "/home(.*)",
  "/lists(.*)",
  "/profile(.*)",
]);

export default clerkMiddleware(
  async (auth, req) => {
    if (isProtectedRoute(req)) {
      await auth.protect();
    }
  },
  // without these, auth.protect() sends visitors to Clerk's hosted Account Portal
  { signInUrl: Routes.SignIn, signUpUrl: Routes.SignUp }
);

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
