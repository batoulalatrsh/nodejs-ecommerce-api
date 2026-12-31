import { getTranslations } from "next-intl/server";
import { DashboardPage } from "@/components/layout/dashboard-page";
import { NoPermission } from "@/components/layout/special-pages";
import { isStaff } from "@/lib/access";
import { getUser } from "@/lib/session";

export default async function Forbidden() {
  const user = await getUser();
  if (!isStaff(user?.role)) return <NoPermission />;

  const t = await getTranslations("states");
  return (
    <DashboardPage title={t("noPermission")}>
      <NoPermission staff />
    </DashboardPage>
  );
}
