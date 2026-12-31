import { getUser } from "@/lib/session";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { DashboardAccountMenu } from "./account-menu";
import { DashboardMenuButton } from "./dashboard-menu";
import { LanguageButton } from "./language-button";

// @desc The top of every dashboard page
//       up: { label, href } of its list, for "New" and "Edit" pages
//       action: a button, such as "New product"
export async function DashboardPage({ title, up, action, children }) {
  const user = await getUser();
  return (
    <main id="content" className="min-w-0 px-3 py-3.5 md:px-6.5 md:py-5">
      <div className="mb-4 flex flex-wrap items-center gap-2.5 md:flex-nowrap md:gap-5">
        <DashboardMenuButton role={user.role} />
        <div className="me-auto min-w-0">
          {up && (
            <Breadcrumbs
              items={[up, { label: title }]}
              className="pb-0.5 text-note"
            />
          )}
          <h1 className="leading-tight">{title}</h1>
        </div>
        {action && (
          <div className="order-5 w-full *:w-full md:order-none md:w-auto">
            {action}
          </div>
        )}
        <LanguageButton className="text-link hover:underline" />
        <DashboardAccountMenu name={user.name} role={user.role} />
      </div>
      {children}
    </main>
  );
}
