import "server-only";
import { cookies } from "next/headers";
import { tokenCookie } from "./cookies";

export async function readToken() {
  return (await cookies()).get(tokenCookie)?.value;
}

// @desc Keep the token where page scripts cannot read it.
//       Works only in actions and route handlers
export async function saveToken(token) {
  const payload = Buffer.from(token.split(".")[1], "base64url");
  const { exp } = JSON.parse(payload);

  (await cookies()).set(tokenCookie, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    // The cookie disappears when the token expires
    expires: new Date(exp * 1000),
  });
}

export async function deleteToken() {
  (await cookies()).delete(tokenCookie);
}
