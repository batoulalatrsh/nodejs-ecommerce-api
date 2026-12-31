import { NoPermission } from "@/components/layout/special-pages";
import { isStaff } from "@/lib/access";
import { getUser } from "@/lib/session";

export default async function Forbidden() {
  const user = await getUser();
  return (
    <div className="wrap pt-6.5">
      <NoPermission staff={isStaff(user?.role)} />
    </div>
  );
}
