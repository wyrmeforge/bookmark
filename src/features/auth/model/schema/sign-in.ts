import { z as u } from "zod";
import { requiredField } from "@/shared/lib/validators";
import { SignInFormFields } from "../types/sign-in";

export const SignInFormSchema = u.object({
  // email or username
  [SignInFormFields.Email]: requiredField,
  // existing passwords may predate the sign-up rules
  [SignInFormFields.Password]: requiredField,
  [SignInFormFields.Remember]: u.boolean().optional(),
});

export type SignInFormValues = u.infer<typeof SignInFormSchema>;
