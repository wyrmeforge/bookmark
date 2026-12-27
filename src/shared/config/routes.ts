export const Routes = {
  SignIn: "/sign-in",
  SignUp: "/sign-up",
  Home: "/home",
  Lists: "/lists",
  Profile: "/profile",
  ForgotPassword: "/forgot-password",
  SsoCallback: "/sso-callback",
} as const;

export type Routes = (typeof Routes)[keyof typeof Routes];

/** The page of one title, by its AniList id. */
export const getAnimeRoute = (anilistId: number | string) =>
  `/anime/${anilistId}`;

/** Filters the lists page takes from its address, applied once on arrival. */
export type TListUrlFilter = "genre" | "studio";

/** The lists, all tabs, filtered to one genre or studio. */
export const getListsRoute = (filter: TListUrlFilter, value: string) =>
  `${Routes.Lists}?${new URLSearchParams({ [filter]: value })}`;
