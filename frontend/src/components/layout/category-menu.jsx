"use client";

import Link from "next/link";
import { createContext, useContext, useState } from "react";
import { Popover } from "radix-ui";
import { useTranslations } from "next-intl";
import { LayoutGrid, Menu as MenuIcon } from "lucide-react";
import { dealsLink } from "./account-links";

const MenuContext = createContext(null);

// @desc The near-black category row and the phone's bottom bar open the same menu
export function CategoryMenuProvider({ children }) {
  const [open, setOpen] = useState(false);
  return <MenuContext value={{ open, setOpen }}>{children}</MenuContext>;
}

const inCategory = (id) => `/products?category=${id}`;
const inSubcategory = (id) => `/products?subcategory=${id}`;

export function CategoryBar({ categories, subcategories }) {
  const t = useTranslations("nav");
  const { open, setOpen } = useContext(MenuContext);
  if (!categories.length) return null;

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Anchor asChild>
        <nav aria-label={t("categories")} className="bg-ink text-white">
          <div className="wrap flex h-[42px] [scrollbar-width:none] items-center gap-5 overflow-x-auto font-medium whitespace-nowrap md:h-[46px] md:gap-7">
            <Popover.Trigger className="flex h-full items-center gap-2 font-semibold focus-visible:-outline-offset-3">
              <MenuIcon aria-hidden="true" className="size-[22px]" />
              {t("allCategories")}
            </Popover.Trigger>
            <Link href={dealsLink} className="font-semibold text-yellow">
              {t("deals")}
            </Link>
            {categories.map((category) => (
              <Link
                key={category._id}
                href={inCategory(category._id)}
                className="hover:text-yellow"
              >
                <bdi>{category.name}</bdi>
              </Link>
            ))}
          </div>
        </nav>
      </Popover.Anchor>
      <Popover.Portal>
        <Popover.Content
          align="start"
          avoidCollisions={false}
          aria-label={t("allCategories")}
          onInteractOutside={(event) => {
            // The bottom button opens and closes the menu itself
            if (event.target.closest?.("[data-categories-button]")) {
              event.preventDefault();
            }
          }}
          onClick={(event) => event.target.closest("a") && setOpen(false)}
          className="z-30 max-h-[70vh] w-(--radix-popover-trigger-width) overflow-y-auto bg-white shadow-menu outline-none"
        >
          <div className="wrap grid grid-cols-2 gap-x-6 gap-y-4.5 py-4 md:grid-cols-3 md:py-5.5 lg:grid-cols-6">
            {categories.map((category) => (
              <div key={category._id}>
                <Link
                  href={inCategory(category._id)}
                  className="block py-1 font-semibold hover:underline"
                >
                  <bdi>{category.name}</bdi>
                </Link>
                {subcategories
                  .filter((sub) => idOf(sub.category) === category._id)
                  .map((sub) => (
                    <Link
                      key={sub._id}
                      href={inSubcategory(sub._id)}
                      className="block py-1 hover:underline"
                    >
                      <bdi>{sub.name}</bdi>
                    </Link>
                  ))}
              </div>
            ))}
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

// The API sends either the id or the whole category
const idOf = (category) => category?._id || category;

// @desc In the phone's bottom bar
export function CategoriesButton({ className }) {
  const t = useTranslations("nav");
  const { open, setOpen } = useContext(MenuContext);

  const toggle = () => {
    // The menu hangs from the category row at the top of the page
    if (!open) window.scrollTo({ top: 0 });
    setOpen(!open);
  };

  return (
    <button
      type="button"
      data-categories-button
      aria-expanded={open}
      onClick={toggle}
      className={className}
    >
      <LayoutGrid aria-hidden="true" className="size-[22px]" />
      {t("categories")}
    </button>
  );
}
