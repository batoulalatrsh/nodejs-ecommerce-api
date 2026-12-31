"use server";

import { cookies } from "next/headers";
import { redirect, RedirectType } from "next/navigation";
import { languageCookie } from "@/lib/cookies";
import { languages } from "@/lib/languages";
import { deleteToken } from "@/lib/token";

// @desc The API has no sign-out, so we only forget the token
export async function signOut() {
  await deleteToken();
  redirect("/", RedirectType.replace);
}

// @desc Next.js draws the page again in the new language. Typed text stays
export async function changeLanguage(language) {
  if (!languages.includes(language)) return;
  (await cookies()).set(languageCookie, language, {
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
    path: "/",
  });
}
