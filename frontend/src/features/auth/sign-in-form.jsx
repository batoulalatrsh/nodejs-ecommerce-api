"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { PasswordField, TextField } from "@/components/ui/field";
import { FormError, useActionForm } from "@/components/ui/form";
import { signIn } from "./actions";
import { signInSchema } from "./schemas";

// @desc returnTo: the page to open afterwards
export function SignInForm({ returnTo }) {
  const t = useTranslations("auth");
  const form = useActionForm({
    schema: signInSchema,
    defaultValues: { email: "", password: "" },
    action: (values) => signIn({ ...values, returnTo }),
  });

  return (
    <form method="post" onSubmit={form.submit} noValidate className="mt-3.5">
      <FormError>{form.error}</FormError>
      <TextField
        ltr
        type="email"
        autoComplete="email"
        label={t("email")}
        {...form.field("email")}
      />
      <PasswordField
        autoComplete="current-password"
        label={t("password")}
        {...form.field("password")}
      />
      <Link
        href="/forgot-password"
        className="-mt-1 mb-3.5 inline-block font-medium text-link hover:underline"
      >
        {t("forgot")}
      </Link>
      <Button type="submit" pending={form.pending} className="w-full">
        {t("signIn")}
      </Button>
    </form>
  );
}
