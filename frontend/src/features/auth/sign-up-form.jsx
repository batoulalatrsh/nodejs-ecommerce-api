"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { PasswordField, TextField } from "@/components/ui/field";
import { FormError, useActionForm } from "@/components/ui/form";
import { signUp } from "./actions";
import { signUpSchema } from "./schemas";

export function SignUpForm({ returnTo }) {
  const t = useTranslations("auth");
  const form = useActionForm({
    schema: signUpSchema,
    defaultValues: { name: "", email: "", password: "", passwordConfirm: "" },
    action: (values) => signUp({ ...values, returnTo }),
  });

  return (
    <form method="post" onSubmit={form.submit} noValidate className="mt-3.5">
      <FormError>{form.error}</FormError>
      <TextField
        autoComplete="name"
        label={t("name")}
        {...form.field("name")}
      />
      <TextField
        ltr
        type="email"
        autoComplete="email"
        label={t("email")}
        {...form.field("email")}
      />
      <PasswordField
        autoComplete="new-password"
        label={t("password")}
        help={t("passwordHelp")}
        {...form.field("password")}
      />
      <PasswordField
        autoComplete="new-password"
        label={t("passwordAgain")}
        {...form.field("passwordConfirm")}
      />
      <Button type="submit" pending={form.pending} className="w-full">
        {t("createAccount")}
      </Button>
    </form>
  );
}
