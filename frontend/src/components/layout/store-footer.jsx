import Link from "next/link";
import { useTranslations } from "next-intl";
import { Logo } from "@/components/ui/logo";
import { contactPhone } from "@/lib/store";
import { dealsLink } from "./account-links";

function Column({ title, children }) {
  return (
    <div>
      <b className="mb-1.5 block">{title}</b>
      {children}
    </div>
  );
}

const link = "block py-1 text-line hover:underline";

export function StoreFooter({ staff }) {
  const t = useTranslations("nav");
  return (
    <footer className="mt-8.5 bg-ink py-[38px] text-white md:py-[46px]">
      <div className="wrap grid grid-cols-2 gap-7 md:grid-cols-[1.6fr_1fr_1fr_1fr]">
        <div>
          <Logo on="dark" className="mb-3.5 h-[26px] md:h-[30px]" />
          <p>{t("slogan")}</p>
          <p>{t("payCash")}</p>
        </div>
        <Column title={t("shop")}>
          <Link className={link} href={dealsLink}>
            {t("deals")}
          </Link>
          <Link className={link} href="/products?sort=-sold">
            {t("bestSellers")}
          </Link>
          <Link className={link} href="/products?sort=-createdAt">
            {t("newArrivals")}
          </Link>
        </Column>
        {!staff && (
          <Column title={t("yourAccount")}>
            <Link className={link} href="/orders">
              {t("orders")}
            </Link>
            <Link className={link} href="/wishlist">
              {t("wishlist")}
            </Link>
            <Link className={link} href="/account/addresses">
              {t("addresses")}
            </Link>
          </Column>
        )}
        {contactPhone && (
          <Column title={t("help")}>
            <a
              dir="ltr"
              className={`${link} rtl:text-right`}
              href={`tel:${contactPhone.replace(/[^+\d]/g, "")}`}
            >
              {contactPhone}
            </a>
          </Column>
        )}
      </div>
    </footer>
  );
}
