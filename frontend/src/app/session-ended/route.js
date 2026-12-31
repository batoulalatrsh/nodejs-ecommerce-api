import { redirect } from "next/navigation";
import { needsSignIn, safeReturnTo } from "@/lib/access";
import { api } from "@/lib/api";
import { deleteToken, readToken } from "@/lib/token";

// @desc The API refused the token: forget it, then sign in again.
//       We ask the API once more, so a link here cannot sign anyone out
export async function GET(request) {
  const returnTo = safeReturnTo(request.nextUrl.searchParams.get("returnTo"));
  const back = returnTo || "/";
  const token = await readToken();

  if (token) {
    let status = 200;
    try {
      await api("/users/getMe", { token });
    } catch (error) {
      status = error.status;
    }
    // Only a problem with the connection: keep the session
    if (status !== 401) redirect(back);
    await deleteToken();
  }

  if (!needsSignIn(back.split("?")[0])) redirect(back);
  redirect(`/sign-in?ended=1&returnTo=${encodeURIComponent(back)}`);
}
