"use client";

import { useReverification, useUser } from "@clerk/nextjs";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/shared/ui/button";
import { Form } from "@/shared/ui/form";
import { FormCheckbox } from "@/shared/ui/form-checkbox";
import { PasswordInput } from "@/shared/ui/password-input";
import { toastClerkError } from "../model/clerk-error";
import type { PasswordFormValues } from "../model/schema";
import { createPasswordFormSchema } from "../model/schema";
import { Section } from "@/shared/ui/section";

const EMPTY: PasswordFormValues = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
  signOutOfOtherSessions: true,
};

export const PasswordSection = () => {
  const { user } = useUser();
  const hasPassword = user?.passwordEnabled ?? false;

  const schema = useMemo(
    () => createPasswordFormSchema(hasPassword),
    [hasPassword]
  );
  const form = useForm<PasswordFormValues>({
    resolver: zodResolver(schema),
    defaultValues: EMPTY,
  });

  const updatePassword = useReverification((values: PasswordFormValues) =>
    user?.updatePassword({
      newPassword: values.newPassword,
      signOutOfOtherSessions: values.signOutOfOtherSessions,
      ...(hasPassword && { currentPassword: values.currentPassword }),
    })
  );

  if (!user) {
    return null;
  }

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await updatePassword(values);
      form.reset(EMPTY);
      toast.success(hasPassword ? "Пароль змінено" : "Пароль встановлено");
    } catch (err) {
      toastClerkError(err, "Не вдалося змінити пароль");
    }
  });

  return (
    <Section
      description={
        hasPassword
          ? "Змініть пароль для входу"
          : "Встановіть пароль, щоб входити без Google"
      }
      title="Пароль"
    >
      <Form {...form}>
        <form className="flex flex-col gap-4" onSubmit={onSubmit}>
          {hasPassword && (
            <PasswordInput label="Поточний пароль" name="currentPassword" />
          )}
          <div className="grid gap-4 md:grid-cols-2">
            <PasswordInput label="Новий пароль" name="newPassword" />
            <PasswordInput label="Повторіть пароль" name="confirmPassword" />
          </div>
          <FormCheckbox
            label="Вийти на всіх інших пристроях"
            name="signOutOfOtherSessions"
          />
          <div className="flex justify-end">
            <Button disabled={form.formState.isSubmitting} type="submit">
              {hasPassword ? "Змінити пароль" : "Встановити пароль"}
            </Button>
          </div>
        </form>
      </Form>
    </Section>
  );
};
