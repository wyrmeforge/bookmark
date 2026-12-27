"use client";

import { useClerk, useReverification, useUser } from "@clerk/nextjs";
import { LogOutIcon, Trash2Icon } from "lucide-react";
import { useState } from "react";
import { Routes } from "@/shared/config";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/shared/ui/alert-dialog";
import { Button } from "@/shared/ui/button";
import { toastClerkError } from "../model/clerk-error";
import { Section } from "@/shared/ui/section";

export const DangerSection = () => {
  const { user } = useUser();
  const { signOut } = useClerk();
  const [isBusy, setIsBusy] = useState(false);
  const deleteUser = useReverification(() => user?.delete());

  if (!user) {
    return null;
  }

  const handleDelete = async () => {
    setIsBusy(true);
    try {
      await deleteUser();
      await signOut({ redirectUrl: Routes.SignIn });
    } catch (err) {
      toastClerkError(err, "Не вдалося видалити акаунт");
      setIsBusy(false);
    }
  };

  return (
    <Section title="Акаунт">
      <div className="flex flex-wrap justify-between gap-2">
        <Button
          onClick={() => signOut({ redirectUrl: Routes.SignIn })}
          variant="outline"
        >
          <LogOutIcon />
          Вийти
        </Button>
        {user.deleteSelfEnabled && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button disabled={isBusy} variant="destructive">
                <Trash2Icon />
                Видалити акаунт
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="w-[90%] rounded-md md:w-full">
              <AlertDialogHeader>
                <AlertDialogTitle>Видалити акаунт?</AlertDialogTitle>
                <AlertDialogDescription>
                  Цю дію неможливо скасувати. Ви більше не зможете увійти в цей
                  акаунт.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Скасувати</AlertDialogCancel>
                <AlertDialogAction onClick={handleDelete}>
                  Видалити
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>
    </Section>
  );
};
