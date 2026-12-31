"use client";

import Link from "next/link";
import { createContext, useCallback, useContext, useState } from "react";
import { Toast } from "radix-ui";
import { useLocale, useTranslations } from "next-intl";
import { X } from "lucide-react";

const NoticeContext = createContext(null);

// @desc A short message that disappears, such as "Added to cart":
//         const notice = useNotice();
//         notice(t("added"), { link: { href: "/cart", label: t("viewCart") } });
//         notice(t("onlyLeft", { count: 3 }), { bad: true });
export const useNotice = () => useContext(NoticeContext);

export function NoticeProvider({ children }) {
  const t = useTranslations("common");
  const language = useLocale();
  const [notices, setNotices] = useState([]);

  const show = useCallback((text, options = {}) => {
    const notice = { id: crypto.randomUUID(), text, ...options };
    // The newest replaces the one before
    setNotices([notice]);
  }, []);

  return (
    <NoticeContext value={show}>
      <Toast.Provider
        label={t("notice")}
        swipeDirection={language === "ar" ? "left" : "right"}
      >
        {children}
        {notices.map(({ id, text, bad, link }) => (
          <Toast.Root
            key={id}
            type={bad ? "foreground" : "background"}
            duration={bad ? 6000 : 4000}
            onOpenChange={(open) => !open && setNotices([])}
            className={`flex items-center gap-3.5 rounded-control py-1 ps-4 pe-1 font-semibold text-white shadow-menu ${bad ? "bg-red" : "bg-ink"}`}
          >
            <Toast.Description className="py-2">{text}</Toast.Description>
            {link && (
              <Toast.Action asChild altText={link.label}>
                <Link href={link.href} className="underline underline-offset-3">
                  {link.label}
                </Link>
              </Toast.Action>
            )}
            <Toast.Close
              aria-label={t("close")}
              className="ms-auto grid size-control shrink-0 place-items-center"
            >
              <X aria-hidden="true" className="size-[18px]" />
            </Toast.Close>
          </Toast.Root>
        ))}
        <Toast.Viewport className="fixed inset-x-3 bottom-21 z-60 md:start-auto md:end-7 md:top-21 md:bottom-auto md:max-w-md" />
      </Toast.Provider>
    </NoticeContext>
  );
}
