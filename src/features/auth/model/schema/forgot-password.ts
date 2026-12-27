import { z as u } from "zod";
import {
  emailField,
  passwordField,
  requiredField,
} from "@/shared/lib/validators";
import { ForgotPasswordFormFields } from "../types/forgot-password";

// Both steps share one form, so both schemas cover every field and each
// step validates only its own.
const allFields = {
  [ForgotPasswordFormFields.Email]: u.string(),
  [ForgotPasswordFormFields.Password]: u.string(),
  [ForgotPasswordFormFields.ConfirmPassword]: u.string(),
  [ForgotPasswordFormFields.VerificationCode]: u.string(),
};

export const ForgotPasswordStep1Schema = u.object({
  ...allFields,
  [ForgotPasswordFormFields.Email]: emailField,
});

export const ForgotPasswordStep2Schema = u
  .object({
    ...allFields,
    [ForgotPasswordFormFields.Password]: passwordField,
    [ForgotPasswordFormFields.VerificationCode]: requiredField,
  })
  .refine(
    (data) =>
      data[ForgotPasswordFormFields.Password] ===
      data[ForgotPasswordFormFields.ConfirmPassword],
    {
      path: [ForgotPasswordFormFields.ConfirmPassword],
      error: "Паролі не співпадають",
    }
  );

export type ForgotPasswordFormValues = u.infer<
  typeof ForgotPasswordStep2Schema
>;
