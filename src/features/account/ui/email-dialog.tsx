"use client";

import { useReverification, useUser } from "@clerk/nextjs";
import type { EmailAddressResource } from "@clerk/nextjs/types";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/shared/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog";
import { Form } from "@/shared/ui/form";
import { FormInput } from "@/shared/ui/form-input";
import { FormInputOTP } from "@/shared/ui/form-input-otp";
import { toastClerkError } from "../model/clerk-error";
import type {
  AddEmailFormValues,
  VerifyEmailFormValues,
} from "../model/schema";
import { AddEmailFormSchema, VerifyEmailFormSchema } from "../model/schema";

const sendCode = (email: EmailAddressResource) =>
  email.prepareVerification({ strategy: "email_code" });

interface IAddStepProps {
  onCreated: (email: EmailAddressResource) => void;
}

const AddStep = ({ onCreated }: IAddStepProps) => {
  const { user } = useUser();
  const createEmail = useReverification((email: string) =>
    user?.createEmailAddress({ email })
  );
  const form = useForm<AddEmailFormValues>({
    resolver: zodResolver(AddEmailFormSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = form.handleSubmit(async ({ email }) => {
    try {
      const created = await createEmail(email);
      if (!created) {
        return;
      }
      await sendCode(created);
      onCreated(created);
    } catch (err) {
      toastClerkError(err, "Не вдалося додати пошту");
    }
  });

  return (
    <Form {...form}>
      <form className="flex flex-col gap-4" onSubmit={onSubmit}>
        <DialogHeader>
          <DialogTitle>Нова пошта</DialogTitle>
          <DialogDescription>
            Надішлемо на неї код, щоб підтвердити, що вона ваша.
          </DialogDescription>
        </DialogHeader>
        <FormInput
          autoComplete="email"
          label="Пошта"
          name="email"
          placeholder="name@example.com"
          type="email"
        />
        <DialogFooter>
          <Button disabled={form.formState.isSubmitting} type="submit">
            Надіслати код
          </Button>
        </DialogFooter>
      </form>
    </Form>
  );
};

interface IVerifyStepProps {
  email: EmailAddressResource;
  onVerified: () => void;
}

const VerifyStep = ({ email, onVerified }: IVerifyStepProps) => {
  const { user } = useUser();
  const form = useForm<VerifyEmailFormValues>({
    resolver: zodResolver(VerifyEmailFormSchema),
    defaultValues: { code: "" },
  });

  const onSubmit = form.handleSubmit(async ({ code }) => {
    try {
      const result = await email.attemptVerification({ code });
      if (result.verification.status !== "verified") {
        toast.error("Код неправильний або недійсний");
        return;
      }
      await user?.reload();
      toast.success("Пошту підтверджено");
      onVerified();
    } catch (err) {
      toastClerkError(err, "Код неправильний або недійсний");
    }
  });

  const resend = async () => {
    try {
      await sendCode(email);
      toast.success("Код надіслано ще раз");
    } catch (err) {
      toastClerkError(err, "Не вдалося надіслати код");
    }
  };

  return (
    <Form {...form}>
      <form className="flex flex-col gap-4" onSubmit={onSubmit}>
        <DialogHeader>
          <DialogTitle>Підтвердження пошти</DialogTitle>
          <DialogDescription>
            Введіть код, надісланий на {email.emailAddress}
          </DialogDescription>
        </DialogHeader>
        <FormInputOTP name="code" required />
        <DialogFooter className="gap-2">
          <Button onClick={resend} type="button" variant="ghost">
            Надіслати ще раз
          </Button>
          <Button disabled={form.formState.isSubmitting} type="submit">
            Підтвердити
          </Button>
        </DialogFooter>
      </form>
    </Form>
  );
};

interface IEmailDialogProps {
  /** null asks for a new address; an address goes straight to its code. */
  email: EmailAddressResource | null;
  onEmailChange: (email: EmailAddressResource | null) => void;
  onOpenChange: (open: boolean) => void;
  open: boolean;
}

export const EmailDialog = ({
  open,
  onOpenChange,
  email,
  onEmailChange,
}: IEmailDialogProps) => (
  <Dialog onOpenChange={onOpenChange} open={open}>
    <DialogContent className="w-[90%] rounded-md md:max-w-md">
      {email ? (
        <VerifyStep email={email} onVerified={() => onOpenChange(false)} />
      ) : (
        <AddStep onCreated={onEmailChange} />
      )}
    </DialogContent>
  </Dialog>
);

export { sendCode as sendEmailCode };
