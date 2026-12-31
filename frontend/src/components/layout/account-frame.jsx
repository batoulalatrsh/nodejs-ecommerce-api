"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { startTransition } from "react";
import { useTranslations } from "next-intl";
import { ChevronDown } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Menu, MenuAction, MenuLink } from "@/components/ui/menu";
import { accountLinks } from "./account-links";
import { signOut } from "./actions";

// @desc The side menu around the client's pages. A menu button on phones.
//       path: only to show it on /dev/components
export function AccountFrame({ path, children }) {
  const t = useTranslations("nav");
  const address = usePathname();
  const pathname = path || address;
  const isHere = ({ href }) =>
    pathname === href || pathname.startsWith(`${href}/`);
  const here = accountLinks.find(isHere);
  const leave = () => startTransition(() => signOut());

  return (
    <div className="wrap">
      <Breadcrumbs
        items={[
          { label: t("home"), href: "/" },
          { label: here ? t(here.name) : t("account") },
        ]}
      />
      <div className="grid items-start gap-3.5 md:grid-cols-[230px_minmax(0,1fr)] md:gap-5">
        <div className="md:hidden">
          <Menu
            trigger={
              <button
                type="button"
                className="flex min-h-control w-full items-center justify-between panel px-4 font-medium"
              >
                {here ? t(here.name) : t("account")}
                <ChevronDown aria-hidden="true" className="size-[18px]" />
              </button>
            }
          >
            {accountLinks.map((link) => (
              <MenuLink key={link.name} href={link.href}>
                {t(link.name)}
              </MenuLink>
            ))}
            <MenuAction onSelect={leave}>{t("signOut")}</MenuAction>
          </Menu>
        </div>
        <nav aria-label={t("account")} className="hidden panel p-5 md:block">
          {accountLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              aria-current={isHere(link) ? "page" : undefined}
              className={`block rounded-control px-3 py-2.5 font-medium ${isHere(link) ? "bg-ink text-white" : "hover:bg-page"}`}
            >
              {t(link.name)}
            </Link>
          ))}
          <button
            type="button"
            onClick={leave}
            className="w-full rounded-control px-3 py-2.5 text-start hover:bg-page"
          >
            {t("signOut")}
          </button>
        </nav>
        <div>{children}</div>
      </div>
    </div>
  );
}
