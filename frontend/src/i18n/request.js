import { cookies, headers } from "next/headers";
import { getRequestConfig } from "next-intl/server";
import { languageCookie } from "@/lib/cookies";
import { pickLanguage } from "@/lib/languages";

export default getRequestConfig(async () => {
  const saved = (await cookies()).get(languageCookie)?.value;
  const browser = (await headers()).get("accept-language");
  const locale = pickLanguage(saved, browser);

  return {
    locale,
    timeZone: "Africa/Cairo",
    messages: (await import(`../../messages/${locale}.json`)).default,
  };
});
