import { z as u } from "zod";
import {
  emailField,
  passwordField,
  requiredField,
} from "@/shared/lib/validators";

export const ProfileFormSchema = u.object({
  firstName: u.string().trim(),
  lastName: u.string().trim(),
  username: u.string().trim(),
});

export type ProfileFormValues = u.infer<typeof ProfileFormSchema>;

export const AddEmailFormSchema = u.object({ email: emailField });

export type AddEmailFormValues = u.infer<typeof AddEmailFormSchema>;

export const VerifyEmailFormSchema = u.object({
  code: requiredField.length(6, "Код має містити 6 цифр"),
});

export type VerifyEmailFormValues = u.infer<typeof VerifyEmailFormSchema>;

/** The current password is checked only when the account already has one. */
export const createPasswordFormSchema = (hasPassword: boolean) =>
  u
    .object({
      currentPassword: hasPassword ? requiredField : u.string(),
      newPassword: passwordField,
      confirmPassword: u.string(),
      signOutOfOtherSessions: u.boolean(),
    })
    .refine((data) => data.newPassword === data.confirmPassword, {
      path: ["confirmPassword"],
      error: "Паролі не співпадають",
    });

export type PasswordFormValues = u.infer<
  ReturnType<typeof createPasswordFormSchema>
>;
