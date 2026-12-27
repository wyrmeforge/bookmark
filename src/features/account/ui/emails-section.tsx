"use client";

import { useReverification, useUser } from "@clerk/nextjs";
import type { EmailAddressResource } from "@clerk/nextjs/types";
import { MoreHorizontalIcon, PlusIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/ui/dropdown-menu";
import { toastClerkError } from "../model/clerk-error";
import { EmailDialog, sendEmailCode } from "./email-dialog";
import { Section } from "@/shared/ui/section";

export const EmailsSection = () => {
  const { user } = useUser();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [pending, setPending] = useState<EmailAddressResource | null>(null);

  const setPrimary = useReverification((id: string) =>
    user?.update({ primaryEmailAddressId: id })
  );
  const removeEmail = useReverification((email: EmailAddressResource) =>
    email.destroy()
  );

  if (!user) {
    return null;
  }

  const openDialog = (email: EmailAddressResource | null) => {
    setPending(email);
    setIsDialogOpen(true);
  };

  const verify = async (email: EmailAddressResource) => {
    try {
      await sendEmailCode(email);
      openDialog(email);
    } catch (err) {
      toastClerkError(err, "Не вдалося надіслати код");
    }
  };

  const makePrimary = async (email: EmailAddressResource) => {
    try {
      await setPrimary(email.id);
      toast.success("Основну пошту змінено");
    } catch (err) {
      toastClerkError(err, "Не вдалося змінити основну пошту");
    }
  };

  const remove = async (email: EmailAddressResource) => {
    try {
      await removeEmail(email);
      await user.reload();
      toast.success("Пошту видалено");
    } catch (err) {
      toastClerkError(err, "Не вдалося видалити пошту");
    }
  };

  return (
    <Section
      action={
        <Button onClick={() => openDialog(null)} size="sm" variant="outline">
          <PlusIcon />
          Додати
        </Button>
      }
      description="Основна пошта — для входу та листів"
      title="Пошта"
    >
      <ul className="flex flex-col divide-y divide-white/10">
        {user.emailAddresses.map((email) => {
          const isPrimary = email.id === user.primaryEmailAddressId;
          const isVerified = email.verification.status === "verified";

          return (
            <li
              className="flex items-center justify-between gap-2 py-2"
              key={email.id}
            >
              <div className="flex min-w-0 flex-wrap items-center gap-2">
                <span className="truncate text-sm">{email.emailAddress}</span>
                {isPrimary && <Badge variant="secondary">Основна</Badge>}
                {!isVerified && (
                  <Badge variant="destructive">Не підтверджена</Badge>
                )}
              </div>
              {!isPrimary && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      aria-label="Дії з поштою"
                      size="icon"
                      variant="ghost"
                    >
                      <MoreHorizontalIcon />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    {isVerified ? (
                      <DropdownMenuItem onSelect={() => makePrimary(email)}>
                        Зробити основною
                      </DropdownMenuItem>
                    ) : (
                      <DropdownMenuItem onSelect={() => verify(email)}>
                        Підтвердити
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem
                      className="text-destructive"
                      onSelect={() => remove(email)}
                    >
                      Видалити
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </li>
          );
        })}
      </ul>
      <EmailDialog
        email={pending}
        onEmailChange={setPending}
        onOpenChange={setIsDialogOpen}
        open={isDialogOpen}
      />
    </Section>
  );
};
