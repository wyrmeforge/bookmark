"use client";

import { useReverification, useUser } from "@clerk/nextjs";
import type { ExternalAccountResource } from "@clerk/nextjs/types";
import { LinkIcon, UnlinkIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Routes } from "@/shared/config";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { toastClerkError } from "../model/clerk-error";
import { Section } from "@/shared/ui/section";

/** Sign-in and sign-up offer only Google, so only Google can be connected. */
const GOOGLE = "oauth_google" as const;

export const ConnectedAccountsSection = () => {
  const { user } = useUser();
  const [isBusy, setIsBusy] = useState(false);

  const connect = useReverification(
    (existing: ExternalAccountResource | undefined) => {
      const redirectUrl = `${window.location.origin}${Routes.Profile}`;
      // An unverified link is retried, not duplicated.
      return existing
        ? existing.reauthorize({ redirectUrl })
        : user?.createExternalAccount({ strategy: GOOGLE, redirectUrl });
    }
  );
  const disconnect = useReverification((account: ExternalAccountResource) =>
    account.destroy()
  );

  if (!user) {
    return null;
  }

  const google = user.externalAccounts.find(
    (account) => account.provider === "google"
  );
  // Without another way in, removing Google would lock the user out.
  const canDisconnect =
    user.passwordEnabled || user.externalAccounts.length > 1;

  const handleConnect = async () => {
    setIsBusy(true);
    try {
      const account = await connect(google);
      const redirect =
        account?.verification?.externalVerificationRedirectURL?.href;
      if (redirect) {
        window.location.href = redirect;
        return;
      }
    } catch (err) {
      toastClerkError(err, "Не вдалося під'єднати Google");
    }
    setIsBusy(false);
  };

  const handleDisconnect = async (account: ExternalAccountResource) => {
    setIsBusy(true);
    try {
      await disconnect(account);
      await user.reload();
      toast.success("Google від'єднано");
    } catch (err) {
      toastClerkError(err, "Не вдалося від'єднати Google");
    }
    setIsBusy(false);
  };

  const needsReconnect = google && google.verification?.status !== "verified";

  return (
    <Section description="Вхід через інші сервіси" title="Під'єднані акаунти">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <span className="text-sm font-medium">Google</span>
          {google && (
            <span className="text-muted-foreground truncate text-sm">
              {google.emailAddress}
            </span>
          )}
          {needsReconnect && (
            <Badge variant="destructive">Потребує під'єднання</Badge>
          )}
        </div>
        {google && !needsReconnect ? (
          <Button
            disabled={isBusy || !canDisconnect}
            onClick={() => handleDisconnect(google)}
            size="sm"
            title={
              canDisconnect
                ? undefined
                : "Спершу встановіть пароль, щоб не втратити доступ"
            }
            variant="ghost"
          >
            <UnlinkIcon />
            Від'єднати
          </Button>
        ) : (
          <Button
            disabled={isBusy}
            onClick={handleConnect}
            size="sm"
            variant="outline"
          >
            <LinkIcon />
            Під'єднати
          </Button>
        )}
      </div>
    </Section>
  );
};
