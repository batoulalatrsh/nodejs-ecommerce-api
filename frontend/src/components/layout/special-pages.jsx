import { useTranslations } from "next-intl";
import { Lock, SearchX } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { State } from "@/components/ui/state";

export function PageNotFound() {
  const t = useTranslations("states");
  return (
    <div className="wrap">
      <div className="mt-6.5 panel">
        <State
          as="h1"
          icon={SearchX}
          title={t("notFoundTitle")}
          text={t("notFoundText")}
        >
          <ButtonLink href="/">{t("goHome")}</ButtonLink>
          <ButtonLink look="second" href="/products">
            {t("allProducts")}
          </ButtonLink>
        </State>
      </div>
    </div>
  );
}

export function NoPermission({ staff }) {
  const t = useTranslations("states");
  return (
    <div className="panel">
      <State
        as="h1"
        icon={Lock}
        title={t("noPermissionTitle")}
        text={t(staff ? "noPermissionStaff" : "noPermissionClient")}
      >
        <ButtonLink href={staff ? "/dashboard" : "/"}>
          {t(staff ? "goDashboard" : "goStore")}
        </ButtonLink>
      </State>
    </div>
  );
}
