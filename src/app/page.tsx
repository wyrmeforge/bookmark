import { redirect } from "next/navigation";
import { Routes } from "@/shared/enums/routes";

// The proxy sends signed-out visitors on to /sign-in.
export default function RootPage() {
  redirect(Routes.Home);
}
