import { z as u } from "zod";

const UPPERCASE_REGEX = /[A-Z]/u;
const DIGIT_REGEX = /[0-9]/u;
const REQUIRED = "Поле обов'язкове";

export const requiredField = u.string().min(1, REQUIRED);

export const emailField = requiredField.pipe(u.email("Невірний формат пошти"));

/** Rules for a new password (sign-up, reset). Sign-in only needs requiredField. */
export const passwordField = requiredField
  .min(8, "Пароль має містити щонайменше 8 символів")
  .refine((val) => UPPERCASE_REGEX.test(val), {
    error: "Пароль має містити хоча б одну велику літеру",
  })
  .refine((val) => DIGIT_REGEX.test(val), {
    error: "Пароль має містити хоча б одну цифру",
  });
