"use client";

import { startTransition } from "react";
import { useTranslations } from "next-intl";
import { User } from "lucide-react";
import { Menu, MenuAction, MenuLink } from "@/components/ui/menu";
import { accountLinks } from "./account-links";
import { signOut } from "./actions";

const staffLinks = [
  { name: "profile", href: "/dashboard/account/profile" },
  { name: "password", href: "/dashboard/account/password" },
  { name: "viewStore", href: "/" },
];

function SignOutItem() {
  const t = useTranslations("nav");
  return (
    <MenuAction onSelect={() => startTransition(() => signOut())}>
      {t("signOut")}
    </MenuAction>
  );
}

// @desc In the yellow header. Staff only see "Sign out" here
export function StoreAccountMenu({ name, staff }) {
  const t = useTranslations("nav");
  return (
    <Menu
      trigger={
        <button
          type="button"
          className="hidden min-h-control items-center gap-1.5 font-semibold md:flex"
        >
          <User aria-hidden="true" className="size-[22px]" />
          <bdi className="max-w-32 truncate">{name}</bdi>
        </button>
      }
    >
      {!staff &&
        accountLinks.map((link) => (
          <MenuLink key={link.name} href={link.href}>
            {t(link.name)}
          </MenuLink>
        ))}
      <SignOutItem />
    </Menu>
  );
}

// @desc At the top of the dashboard
export function DashboardAccountMenu({ name, role }) {
  const t = useTranslations("nav");
  return (
    <Menu
      trigger={
        <button
          type="button"
          aria-label={t("accountOf", { name })}
          className="flex min-h-control min-w-control items-center justify-center gap-2 rounded-control bg-white px-3 py-1 text-start leading-tight"
        >
          <User aria-hidden="true" className="size-[22px]" />
          <span className="hidden md:block">
            <bdi className="block max-w-40 truncate font-semibold">{name}</bdi>
            <span className="text-small text-quiet">{t(role)}</span>
          </span>
        </button>
      }
    >
      {staffLinks.map((link) => (
        <MenuLink key={link.name} href={link.href}>
          {t(link.name)}
        </MenuLink>
      ))}
      <SignOutItem />
    </Menu>
  );
}
