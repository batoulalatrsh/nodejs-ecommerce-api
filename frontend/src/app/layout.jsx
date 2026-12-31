import { NextIntlClientProvider } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { Providers } from "@/components/layout/providers";
import { directionOf } from "@/lib/languages";
import "./globals.css";

export async function generateMetadata() {
  const t = await getTranslations("common");
  return {
    title: { default: `olea | ${t("slogan")}`, template: "%s | olea" },
    description: t("description"),
  };
}

export default async function RootLayout({ children }) {
  const language = await getLocale();
  const direction = directionOf(language);
  const t = await getTranslations("common");

  return (
    <html lang={language} dir={direction}>
      <body>
        <a
          href="#content"
          className="sr-only z-60 rounded-control bg-white p-3 focus:not-sr-only focus:fixed focus:start-3 focus:top-3"
        >
          {t("skip")}
        </a>
        <NextIntlClientProvider>
          <Providers direction={direction}>{children}</Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
