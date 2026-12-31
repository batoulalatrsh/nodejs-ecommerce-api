import { getTranslations } from "next-intl/server";
import { DashboardPage } from "@/components/layout/dashboard-page";
import { requireAccess } from "@/lib/session";

export async function generateMetadata() {
  const t = await getTranslations("nav");
  return { title: t("dashboard") };
}

// The orders that need action come with the orders feature
export default async function DashboardHomePage() {
  const user = await requireAccess("/dashboard");
  const t = await getTranslations("nav");

  return (
    <DashboardPage title={t("home")}>
      <div className="panel p-5">
        <h2 className="text-panel">
          {t.rich("welcome", {
            name: user.name,
            bdi: (text) => <bdi>{text}</bdi>,
          })}
        </h2>
      </div>
    </DashboardPage>
  );
}
