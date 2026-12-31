"use client";

import { useId, useState } from "react";
import { useTranslations } from "next-intl";

export const inputLook =
  "h-control w-full rounded-control border bg-white px-3 text-control disabled:bg-page disabled:text-quiet";
export const borderLook = (error) =>
  error
    ? "border-red shadow-[inset_0_0_0_1px_var(--color-red)]"
    : "border-field";

// @desc The label above, help and error below. Used by every kind of field
export function FieldFrame({ id, label, optional, help, error, children }) {
  const t = useTranslations("common");
  return (
    <div className="mb-4">
      <label htmlFor={id} className="mb-1.5 block font-medium">
        {label}
        {optional && (
          <span className="font-normal text-quiet"> {t("optional")}</span>
        )}
      </label>
      {children}
      {help && (
        <p id={`${id}-help`} className="mt-1.5 text-small text-quiet">
          {help}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-note text-red">
          {error}
        </p>
      )}
    </div>
  );
}

// @desc What a screen reader needs to connect a field with its texts
export const describe = (id, help, error) => ({
  id,
  "aria-invalid": error ? true : undefined,
  "aria-describedby":
    [help && `${id}-help`, error && `${id}-error`].filter(Boolean).join(" ") ||
    undefined,
});

// @desc ltr: for emails, phones and codes, which read left to right in Arabic too
export function TextField({
  label,
  optional,
  help,
  error,
  ltr,
  className = "",
  ...props
}) {
  const id = useId();
  return (
    <FieldFrame {...{ id, label, optional, help, error }}>
      <input
        type="text"
        dir={ltr ? "ltr" : undefined}
        className={`${inputLook} ${borderLook(error)} ${ltr ? "rtl:text-right" : ""} ${className}`}
        {...describe(id, help, error)}
        {...props}
      />
    </FieldFrame>
  );
}

export function PasswordField({ label, help, error, ...props }) {
  const id = useId();
  const t = useTranslations("common");
  const [visible, setVisible] = useState(false);

  return (
    <FieldFrame {...{ id, label, help, error }}>
      <div className="relative">
        <input
          type={visible ? "text" : "password"}
          dir="ltr"
          className={`${inputLook} ${borderLook(error)} pr-20 rtl:pr-3 rtl:pl-20 rtl:text-right`}
          {...describe(id, help, error)}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible(!visible)}
          aria-label={t(visible ? "hidePassword" : "showPassword")}
          className="absolute inset-y-0 end-0 rounded-control px-3 font-medium text-link hover:underline"
        >
          {t(visible ? "hide" : "show")}
        </button>
      </div>
    </FieldFrame>
  );
}
