import { DashboardMenu } from "@/components/layout/dashboard-menu";
import { StoreFrame } from "@/components/layout/store-frame";
import { isStaff } from "@/lib/access";
import { getUser } from "@/lib/session";

export const metadata = { robots: { index: false } };

export default async function DashboardLayout({ children }) {
  const user = await getUser();
  // Others see "No permission" inside the store
  if (!isStaff(user?.role)) {
    return (
      <StoreFrame>
        <div className="wrap pt-6.5">{children}</div>
      </StoreFrame>
    );
  }

  return (
    <div className="min-h-dvh md:grid md:grid-cols-[228px_minmax(0,1fr)]">
      <div className="hidden bg-ink px-3.5 py-5 text-white md:block">
        <DashboardMenu role={user.role} />
      </div>
      {children}
    </div>
  );
}
