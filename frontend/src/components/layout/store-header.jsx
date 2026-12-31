import Link from "next/link";
import { useTranslations } from "next-intl";
import { Heart, LayoutGrid, Package, User } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { isStaff } from "@/lib/access";
import { StoreAccountMenu } from "./account-menu";
import { CartLink } from "./cart-link";
import { LanguageButton } from "./language-button";
import { SearchForm } from "./search-form";

const link = "min-h-control items-center gap-1.5 font-semibold";

export function StoreHeader({ user, categories, cartCount }) {
  const t = useTranslations("nav");
  const staff = isStaff(user?.role);

  return (
    <header className="sticky top-0 z-20 bg-yellow">
      <div className="wrap flex flex-wrap items-center gap-x-3.5 gap-y-1 pt-2 pb-3 md:h-18 md:flex-nowrap md:gap-x-6 md:py-0">
        <Link href="/" className="shrink-0">
          <Logo on="yellow" className="h-[26px] md:h-[30px]" />
        </Link>
        <SearchForm categories={categories} />
        <nav
          aria-label={t("account")}
          className="ms-auto flex items-center gap-[15px] whitespace-nowrap md:ms-0 xl:gap-[22px]"
        >
          <LanguageButton />
          {!user && (
            <>
              <Link href="/sign-in" className={`flex ${link}`}>
                <User aria-hidden="true" className="size-[22px]" />
                {t("signIn")}
              </Link>
              <Link href="/sign-up" className={`hidden lg:flex ${link}`}>
                {t("signUp")}
              </Link>
            </>
          )}
          {staff && (
            <Link href="/dashboard" className={`flex ${link}`}>
              <LayoutGrid aria-hidden="true" className="size-[22px]" />
              {t("dashboard")}
            </Link>
          )}
          {user && <StoreAccountMenu name={user.name} staff={staff} />}
          {user && !staff && (
            <>
              <Link href="/orders" className={`hidden lg:flex ${link}`}>
                <Package aria-hidden="true" className="size-[22px]" />
                {t("orders")}
              </Link>
              <Link href="/wishlist" className={`hidden lg:flex ${link}`}>
                <Heart
                  aria-hidden="true"
                  strokeWidth={1.25}
                  className="size-[22px]"
                />
                {t("wishlist")}
              </Link>
            </>
          )}
          {!staff && <CartLink count={cartCount} />}
        </nav>
      </div>
    </header>
  );
}
