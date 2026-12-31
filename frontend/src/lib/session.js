import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { forbidden, redirect } from "next/navigation";
import { decide } from "./access";
import { api } from "./api";
import { readToken } from "./token";

// @desc The signed-in user from the API, or null for a guest.
//       "cache" asks only once while one page is prepared
export const getUser = cache(async () => {
  if (!(await readToken())) return null;
  const { data } = await api("/users/getMe", { signedIn: true });
  return data;
});

// @desc The first line of every page that is not public:
//         const user = await requireAccess("/cart");
//       Sends the wrong visitor away, and returns the user
export async function requireAccess(route) {
  const user = await getUser();
  const result = decide(route, user?.role);

  if (result === "signIn") {
    const path = (await headers()).get("x-path") || route;
    redirect(`/sign-in?returnTo=${encodeURIComponent(path)}`);
  }
  if (result === "noPermission") forbidden();
  if (result.goTo) redirect(result.goTo);
  return user;
}
