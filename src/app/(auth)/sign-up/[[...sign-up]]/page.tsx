import type { Metadata } from "next";
import { SignUpForm } from "@/features/auth/ui/sign-up-form";

export const metadata: Metadata = {
  title: "Реєстрація | YOOKOSO",
  description: "Форма реєстрації - YOKOSO",
};

const SignUp = () => <SignUpForm />;

export default SignUp;
