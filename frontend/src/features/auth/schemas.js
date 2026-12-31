import { z } from "zod";

// The texts are keys in messages/*.json, under "errors"

const email = z.string().trim().toLowerCase().pipe(z.email("email"));

// The API removes "$" from every value, so the saved password would differ
const newPassword = z
  .string()
  .refine((value) => !value.includes("$"), "dollar")
  .min(6, "password");

const samePasswords = (name) => [
  (values) => values[name] === values.passwordConfirm,
  { path: ["passwordConfirm"], message: "passwordsDiffer" },
];

export const signInSchema = z.object({
  email,
  password: z.string().min(1, "required"),
});

export const signUpSchema = z
  .object({
    name: z.string().trim().min(2, "tooShort2"),
    email,
    password: newPassword,
    passwordConfirm: z.string(),
  })
  .refine(...samePasswords("password"));

export const emailSchema = z.object({ email });

export const codeSchema = z.object({
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "code"),
});

export const newPasswordSchema = z
  .object({ newPassword, passwordConfirm: z.string() })
  .refine(...samePasswords("newPassword"));
