"use client";

import { useTransition } from "react";
import { useLocale } from "next-intl";
import { changeLanguage } from "./actions";

export function LanguageButton({ className = "" }) {
  const [pending, startTransition] = useTransition();
  const other = useLocale() === "ar" ? "en" : "ar";

  return (
    <button
      type="button"
      lang={other}
      disabled={pending}
      onClick={() => startTransition(() => changeLanguage(other))}
      className={`min-h-control font-semibold ${className}`}
    >
      {other === "ar" ? "العربية" : "English"}
    </button>
  );
}
