import { getTranslations } from "next-intl/server";
import { SearchX } from "lucide-react";
import { DashboardPage } from "@/components/layout/dashboard-page";
import { ButtonLink } from "@/components/ui/button";
import { State } from "@/components/ui/state";

// @desc For notFound() in a dashboard page, when an item was deleted
export default async function NotFound() {
  const t = await getTranslations("states");
  return (
    <DashboardPage title={t("itemNotFound")}>
      <div className="panel">
        <State
          icon={SearchX}
          title={t("itemNotFound")}
          text={t("itemNotFoundText")}
        >
          <ButtonLink href="/dashboard">{t("goDashboard")}</ButtonLink>
        </State>
      </div>
    </DashboardPage>
  );
}
