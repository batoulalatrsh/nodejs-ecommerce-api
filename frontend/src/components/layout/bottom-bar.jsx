"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { House, ShoppingCart, User } from "lucide-react";
import { CategoriesButton } from "./category-menu";

const item =
  "grid min-h-control content-center justify-items-center gap-px text-[12px] font-medium";

// @desc Phones only: Home, Categories, Cart, Account
export function BottomBar({ signedIn }) {
  const t = useTranslations("nav");
  const pathname = usePathname();

  const renderLink = (href, Icon, label, active) => (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`${item} ${active ? "underline underline-offset-4" : ""}`}
    >
      <Icon aria-hidden="true" className="size-[22px]" />
      {label}
    </Link>
  );

  return (
    <nav
      aria-label={t("main")}
      className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-4 border-t border-line bg-white py-1.5 md:hidden"
    >
      {renderLink("/", House, t("home"), pathname === "/")}
      <CategoriesButton className={item} />
      {renderLink("/cart", ShoppingCart, t("cart"), pathname === "/cart")}
      {signedIn
        ? renderLink(
            "/account",
            User,
            t("account"),
            pathname.startsWith("/account"),
          )
        : renderLink("/sign-in", User, t("account"), false)}
    </nav>
  );
}
