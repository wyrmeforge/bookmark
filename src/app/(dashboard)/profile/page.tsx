import type { Metadata } from "next";
import {
  ConnectedAccountsSection,
  DangerSection,
  EmailsSection,
  PasswordSection,
  ProfileSection,
  SessionsSection,
} from "@/features/account";
import { ListTransferSection } from "@/features/list-transfer";
import { ScrollToTop } from "@/shared/ui/scroll-to-top";

export const metadata: Metadata = {
  title: "Профіль | YOOKOSO",
  description: "Профіль | YOOKOSO",
};

const ProfilePage = () => (
  <div className="scrollbar-fancy min-h-0 flex-1 overflow-y-auto pb-24 md:pt-4 md:pb-8">
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-4">
      <ProfileSection />
      <ListTransferSection />
      <EmailsSection />
      <ConnectedAccountsSection />
      <PasswordSection />
      <SessionsSection />
      <DangerSection />
    </div>
    <ScrollToTop />
  </div>
);

export default ProfilePage;
