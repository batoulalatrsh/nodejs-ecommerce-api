"use client";

import { useState, useTransition } from "react";
import { unstable_rethrow as rethrowRedirect } from "next/navigation";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CircleAlert } from "lucide-react";

// @desc Connects a form with its schema and its action. Every form uses it:
//
//   const form = useActionForm({ schema, action, defaultValues });
//   <form onSubmit={form.submit} noValidate>
//     <FormError>{form.error}</FormError>
//     <TextField label={t("email")} {...form.field("email")} />
//     <Button type="submit" pending={form.pending}>…</Button>
//
//   action   gets the checked values. Returns nothing when it worked,
//            or failure(error) from src/lib/errors.js
//   onDone   runs after it worked, when the action does not open another page
//   A list (Select) that starts empty needs z.string("required") in its schema
export function useActionForm({ schema, action, defaultValues, onDone }) {
  const t = useTranslations("errors");
  const [errorKey, setErrorKey] = useState(null);
  const [pending, startTransition] = useTransition();
  const { register, handleSubmit, setError, formState, control } = useForm({
    resolver: zodResolver(schema),
    defaultValues: keepTyped(defaultValues),
  });

  const send = async (values) => {
    let result;
    try {
      result = await action(values);
    } catch (error) {
      rethrowRedirect(error);
      result = { error: "connection" };
    }

    startTransition(() => {
      if (!result) return onDone?.(values);

      // Show each error under its field; anything else goes above the form
      const names = Object.keys(result.fields || {}).filter(
        (name) => name in defaultValues,
      );
      names.forEach((name, i) =>
        setError(
          name,
          { message: result.fields[name] },
          { shouldFocus: i === 0 },
        ),
      );
      if (!names.length) setErrorKey(result.error);
    });
  };

  const submit = handleSubmit((values) => {
    setErrorKey(null);
    startTransition(() => send(values));
  });

  // Schemas and actions give keys, so errors follow the chosen language
  const errorOf = (name) => {
    const key = formState.errors[name]?.message;
    return key && t(key);
  };

  return {
    submit,
    pending,
    control,
    errorOf,
    error: errorKey && t(errorKey),
    field: (name) => ({ ...register(name), error: errorOf(name) }),
  };
}

// An empty start value would delete what was typed before the page was ready
const keepTyped = (values) =>
  Object.fromEntries(
    Object.entries(values).map(([name, value]) => [
      name,
      value === "" ? undefined : value,
    ]),
  );

export function FormError({ children }) {
  return (
    <div role="alert">
      {children && (
        <p className="mb-4 flex gap-2 rounded-control border border-red px-3 py-2.5 font-medium text-red">
          <CircleAlert aria-hidden="true" className="mt-px size-5 shrink-0" />
          {children}
        </p>
      )}
    </div>
  );
}
