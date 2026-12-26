import type { MetadataRoute } from "next";
import { SITE_URL } from "@/shared/config/site";
import { Routes } from "@/shared/enums/routes";

// Only the public pages; everything else needs a signed-in user.
export default function sitemap(): MetadataRoute.Sitemap {
  return [Routes.SignIn, Routes.SignUp].map((route) => ({
    url: `${SITE_URL}${route}`,
  }));
}
