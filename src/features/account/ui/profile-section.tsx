"use client";

import { useUser } from "@clerk/nextjs";
import { zodResolver } from "@hookform/resolvers/zod";
import { CameraIcon, Trash2Icon } from "lucide-react";
import type { ChangeEvent } from "react";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/shared/ui/button";
import { Form } from "@/shared/ui/form";
import { FormInput } from "@/shared/ui/form-input";
import { toastClerkError } from "../model/clerk-error";
import type { ProfileFormValues } from "../model/schema";
import { ProfileFormSchema } from "../model/schema";
import { Section } from "@/shared/ui/section";

const MAX_IMAGE_SIZE = 10 * 1024 * 1024;

const AvatarEditor = () => {
  const { user } = useUser();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  if (!user) {
    return null;
  }

  const setImage = async (file: File | null) => {
    setIsUploading(true);
    try {
      await user.setProfileImage({ file });
      await user.reload();
      toast.success(file ? "Фото оновлено" : "Фото видалено");
    } catch (err) {
      toastClerkError(err, "Не вдалося змінити фото");
    } finally {
      setIsUploading(false);
    }
  };

  const handleFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) {
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      toast.error("Фото завелике", { description: "Максимум 10 МБ." });
      return;
    }
    setImage(file);
  };

  return (
    <div className="flex items-center gap-4">
      {/* biome-ignore lint/performance/noImgElement: Clerk serves its own resized image */}
      <img
        alt="Аватар"
        className="size-20 rounded-full border border-white/10 object-cover"
        height={80}
        src={user.imageUrl}
        width={80}
      />
      <div className="flex flex-wrap gap-2">
        <input
          accept="image/png,image/jpeg,image/gif,image/webp"
          className="hidden"
          onChange={handleFile}
          ref={inputRef}
          type="file"
        />
        <Button
          disabled={isUploading}
          onClick={() => inputRef.current?.click()}
          size="sm"
          variant="outline"
        >
          <CameraIcon />
          Завантажити
        </Button>
        {user.hasImage && (
          <Button
            disabled={isUploading}
            onClick={() => setImage(null)}
            size="sm"
            variant="ghost"
          >
            <Trash2Icon />
            Видалити
          </Button>
        )}
      </div>
    </div>
  );
};

export const ProfileSection = () => {
  const { user } = useUser();

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(ProfileFormSchema),
    values: {
      firstName: user?.firstName ?? "",
      lastName: user?.lastName ?? "",
      username: user?.username ?? "",
    },
  });

  if (!user) {
    return null;
  }

  const hasUsername = user.username !== null;

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await user.update({
        firstName: values.firstName,
        lastName: values.lastName,
        ...(hasUsername && { username: values.username }),
      });
      toast.success("Профіль оновлено");
    } catch (err) {
      toastClerkError(err, "Не вдалося оновити профіль");
    }
  });

  return (
    <Section description="Фото та ім'я, які бачите ви" title="Профіль">
      <AvatarEditor />
      <Form {...form}>
        <form className="flex flex-col gap-4" onSubmit={onSubmit}>
          <div className="grid gap-4 md:grid-cols-2">
            <FormInput
              autoComplete="given-name"
              label="Ім'я"
              name="firstName"
            />
            <FormInput
              autoComplete="family-name"
              label="Прізвище"
              name="lastName"
            />
            {hasUsername && (
              <FormInput
                autoComplete="username"
                label="Нікнейм"
                name="username"
              />
            )}
          </div>
          <div className="flex justify-end gap-2">
            <Button
              disabled={!form.formState.isDirty || form.formState.isSubmitting}
              onClick={() => form.reset()}
              type="button"
              variant="ghost"
            >
              Скасувати
            </Button>
            <Button
              disabled={!form.formState.isDirty || form.formState.isSubmitting}
              type="submit"
            >
              Зберегти
            </Button>
          </div>
        </form>
      </Form>
    </Section>
  );
};
