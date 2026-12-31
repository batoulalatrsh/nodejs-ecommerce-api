import Link from "next/link";
import { useTranslations } from "next-intl";
import { ShoppingCart } from "lucide-react";

// @desc The cart with its number in a red circle. No number for 0 or a guest
export function CartLink({ count }) {
  const t = useTranslations("nav");
  return (
    <Link
      href="/cart"
      aria-label={count ? t("cartWith", { count }) : t("cart")}
      className="flex min-h-control items-center gap-2.5 font-semibold"
    >
      <span className="relative">
        <ShoppingCart aria-hidden="true" className="size-[22px]" />
        {count > 0 && (
          <span
            data-testid="cart-count"
            dir="ltr"
            className="absolute -top-2.5 -right-[9px] grid h-5 min-w-5 place-items-center rounded-full bg-red px-[5px] text-[12px] leading-none font-semibold text-white"
          >
            {count > 99 ? "99+" : count}
          </span>
        )}
      </span>
      <span className="hidden lg:inline">{t("cart")}</span>
    </Link>
  );
}
