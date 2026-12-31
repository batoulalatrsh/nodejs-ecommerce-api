"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Dialog } from "radix-ui";
import { useTranslations } from "next-intl";
import {
  Award,
  House,
  LayoutGrid,
  List,
  Menu as MenuIcon,
  Package,
  Star,
  Tag,
  Users,
  X,
} from "lucide-react";
import { Logo } from "@/components/ui/logo";

// "name" and "title" are keys in messages, under "nav"
const sections = [
  { links: [{ name: "home", href: "/dashboard", icon: House }] },
  {
    title: "sales",
    links: [
      { name: "orders", href: "/dashboard/orders", icon: Package },
      { name: "coupons", href: "/dashboard/coupons", icon: Tag },
    ],
  },
  {
    title: "catalog",
    links: [
      { name: "products", href: "/dashboard/products", icon: LayoutGrid },
      { name: "categories", href: "/dashboard/categories", icon: MenuIcon },
      { name: "subcategories", href: "/dashboard/subcategories", icon: List },
      { name: "brands", href: "/dashboard/brands", icon: Award },
    ],
  },
  {
    title: "community",
    links: [{ name: "reviews", href: "/dashboard/reviews", icon: Star }],
  },
  {
    title: "people",
    adminOnly: true,
    links: [{ name: "users", href: "/dashboard/users", icon: Users }],
  },
];

export function DashboardMenu({ role }) {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const isHere = (href) =>
    href === "/dashboard"
      ? pathname === href
      : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <nav aria-label={t("dashboard")}>
      <Link href="/dashboard" className="block px-2.5 pt-1 pb-4.5">
        <Logo on="dark" className="h-7" />
      </Link>
      {sections
        .filter((section) => !section.adminOnly || role === "admin")
        .map(({ title, links }) => (
          <div key={title || "home"}>
            {title && (
              <h2 className="mx-3 mt-3.5 mb-1 text-small font-normal text-faint">
                {t(title)}
              </h2>
            )}
            {links.map(({ name, href, icon: Icon }) => (
              <Link
                key={name}
                href={href}
                aria-current={isHere(href) ? "page" : undefined}
                className={`flex min-h-control items-center gap-3 rounded-control px-3 ${isHere(href) ? "bg-yellow font-semibold text-ink" : "font-medium hover:bg-ink-hover"}`}
              >
                <Icon aria-hidden="true" className="size-[22px]" />
                {t(name)}
              </Link>
            ))}
          </div>
        ))}
    </nav>
  );
}

// @desc Phones: the same menu behind a button
export function DashboardMenuButton({ role }) {
  const t = useTranslations("nav");
  const [open, setOpen] = useState(false);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger
        aria-label={t("menu")}
        className="grid size-control place-items-center md:hidden"
      >
        <MenuIcon aria-hidden="true" className="size-[22px]" />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-ink/55" />
        <Dialog.Content
          aria-describedby={undefined}
          onClick={(event) => event.target.closest("a") && setOpen(false)}
          className="fixed inset-y-0 start-0 z-50 w-[250px] overflow-y-auto bg-ink px-3.5 py-5 text-white"
        >
          <Dialog.Title className="sr-only">{t("menu")}</Dialog.Title>
          <DashboardMenu role={role} />
          <Dialog.Close
            aria-label={t("closeMenu")}
            className="absolute end-2 top-3.5 grid size-control place-items-center rounded-control hover:bg-ink-hover"
          >
            <X aria-hidden="true" className="size-[22px]" />
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
