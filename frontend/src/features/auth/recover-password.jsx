"use client";

import { useEffect, useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { PasswordField, TextField } from "@/components/ui/field";
import { FormError, useActionForm } from "@/components/ui/form";
import { checkCode, saveNewPassword, sendCode } from "./actions";
import { codeSchema, emailSchema, newPasswordSchema } from "./schemas";

// The API keeps a code for 10 minutes
const codeLife = 10 * 60;

// @desc Three steps on one page. The email stays in memory, never in the address
export function RecoverPassword() {
  const t = useTranslations("auth");
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [sentAt, setSentAt] = useState(0);

  const codeSent = (values) => {
    setEmail(values.email);
    setSentAt(Date.now());
    setStep(2);
  };

  return (
    <>
      <ol className="mb-5 grid grid-cols-3 gap-2 text-center text-note text-quiet">
        {["stepEmail", "stepCode", "stepPassword"].map((name, i) => (
          <li
            key={name}
            aria-current={step === i + 1 ? "step" : undefined}
            className={`border-t-4 pt-1.5 ${step > i ? "border-ink font-medium text-ink" : "border-line"}`}
          >
            {t(name)}
          </li>
        ))}
      </ol>
      {step === 1 && <EmailStep onDone={codeSent} />}
      {step === 2 && (
        <CodeStep
          email={email}
          sentAt={sentAt}
          onSentAgain={() => setSentAt(Date.now())}
          onDone={() => setStep(3)}
        />
      )}
      {step === 3 && (
        <PasswordStep email={email} onStartAgain={() => setStep(1)} />
      )}
    </>
  );
}

function EmailStep({ onDone }) {
  const t = useTranslations("auth");
  const form = useActionForm({
    schema: emailSchema,
    defaultValues: { email: "" },
    action: sendCode,
    onDone,
  });

  return (
    <>
      <h1 className="mb-2">{t("recoverTitle")}</h1>
      <p className="text-quiet">{t("recoverText")}</p>
      <form method="post" onSubmit={form.submit} noValidate className="mt-3.5">
        <FormError>{form.error}</FormError>
        <TextField
          ltr
          type="email"
          autoComplete="email"
          label={t("email")}
          {...form.field("email")}
        />
        <Button type="submit" pending={form.pending} className="w-full">
          {t("sendCode")}
        </Button>
      </form>
    </>
  );
}

function CodeStep({ email, sentAt, onSentAgain, onDone }) {
  const t = useTranslations("auth");
  const errors = useTranslations("errors");
  const [sending, startSending] = useTransition();
  const [sendError, setSendError] = useState(null);
  const left = useSecondsLeft(sentAt);
  const form = useActionForm({
    schema: codeSchema,
    defaultValues: { code: "" },
    action: ({ code }) => checkCode({ email, code }),
    onDone,
  });

  const sendAgain = () =>
    startSending(async () => {
      const result = await sendCode({ email }).catch(() => ({
        error: "connection",
      }));
      setSendError(result?.error);
      if (!result) onSentAgain();
    });

  return (
    <>
      <h1 className="mb-2">{t("codeTitle")}</h1>
      <p className="text-quiet">
        {t.rich("codeText", { email, bdi: (text) => <bdi>{text}</bdi> })}
      </p>
      <form method="post" onSubmit={form.submit} noValidate className="mt-3.5">
        <FormError>{form.error || (sendError && errors(sendError))}</FormError>
        <TextField
          ltr
          inputMode="numeric"
          maxLength={6}
          autoComplete="one-time-code"
          label={t("codeLabel")}
          className="h-14! text-center! text-title! tracking-[.4em]"
          {...form.field("code")}
        />
        <p className="mb-3.5 text-small text-quiet">
          {left > 0
            ? t.rich("codeTime", {
                time: `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`,
                b: (text) => <b dir="ltr">{text}</b>,
              })
            : t("codeEnded")}
        </p>
        <Button type="submit" pending={form.pending} className="w-full">
          {t("continue")}
        </Button>
      </form>
      <button
        type="button"
        disabled={sending}
        onClick={sendAgain}
        className="mx-auto mt-1.5 block min-h-control font-medium text-link hover:underline disabled:text-quiet"
      >
        {t("sendAgain")}
      </button>
    </>
  );
}

function PasswordStep({ email, onStartAgain }) {
  const t = useTranslations("auth");
  const form = useActionForm({
    schema: newPasswordSchema,
    defaultValues: { newPassword: "", passwordConfirm: "" },
    action: ({ newPassword }) => saveNewPassword({ email, newPassword }),
  });

  return (
    <>
      <h1>{t("newPasswordTitle")}</h1>
      <form method="post" onSubmit={form.submit} noValidate className="mt-3.5">
        <FormError>{form.error}</FormError>
        <PasswordField
          autoComplete="new-password"
          label={t("newPassword")}
          help={t("passwordHelp")}
          {...form.field("newPassword")}
        />
        <PasswordField
          autoComplete="new-password"
          label={t("newPasswordAgain")}
          {...form.field("passwordConfirm")}
        />
        <Button type="submit" pending={form.pending} className="w-full">
          {t("saveAndSignIn")}
        </Button>
      </form>
      {form.error && (
        <button
          type="button"
          onClick={onStartAgain}
          className="mx-auto mt-1.5 block min-h-control font-medium text-link hover:underline"
        >
          {t("startAgain")}
        </button>
      )}
    </>
  );
}

function useSecondsLeft(sentAt) {
  const secondsLeft = () =>
    Math.max(0, codeLife - Math.floor((Date.now() - sentAt) / 1000));
  const [left, setLeft] = useState(codeLife);

  useEffect(() => {
    const timer = setInterval(() => setLeft(secondsLeft()), 1000);
    return () => clearInterval(timer);
  });
  return left;
}
