import { Fragment } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { ChevronRight } from "lucide-react";

// @desc items: [{ label, href }]. The last one is the current page, without href
export function Breadcrumbs({ items, className = "py-3.5" }) {
  const t = useTranslations("common");
  return (
    <nav
      aria-label={t("path")}
      className={`flex flex-wrap items-center gap-1.5 text-quiet ${className}`}
    >
      {items.map(({ label, href }) => (
        <Fragment key={label}>
          {href ? (
            <>
              <Link href={href} className="hover:underline">
                {label}
              </Link>
              <ChevronRight aria-hidden="true" className="size-3.5 flip" />
            </>
          ) : (
            <b aria-current="page" className="text-ink">
              {label}
            </b>
          )}
        </Fragment>
      ))}
    </nav>
  );
}
