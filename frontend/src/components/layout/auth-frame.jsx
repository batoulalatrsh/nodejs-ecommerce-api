import Link from "next/link";
import { useTranslations } from "next-intl";
import { Logo } from "@/components/ui/logo";
import { LanguageButton } from "./language-button";

// @desc The sign-in pages: the logo and one white card, without menus
export function AuthFrame({ children }) {
  const t = useTranslations("nav");
  return (
    <div className="min-h-dvh pb-10">
      <header className="mx-auto flex max-w-[1100px] items-center justify-between px-3 py-2.5 md:px-5 md:py-3">
        <Link href="/">
          <Logo on="white" className="h-7 md:h-[34px]" />
        </Link>
        <div className="flex items-center gap-4.5 text-link">
          <LanguageButton className="hover:underline" />
          <Link href="/" className="font-medium hover:underline">
            {t("backToStore")}
          </Link>
        </div>
      </header>
      <main
        id="content"
        className="mx-3 mt-2.5 panel p-5 md:mx-auto md:mt-7 md:w-[430px] md:p-7"
      >
        {children}
      </main>
    </div>
  );
}
