import { NextResponse } from "next/server";
import { needsSignIn } from "@/lib/access";
import { tokenCookie } from "@/lib/cookies";

// @desc Runs before a page opens: sends guests to sign-in without waiting
//       for the API. The real check is requireAccess() in each page
export function proxy(request) {
  const { pathname, searchParams } = request.nextUrl;
  const query = new URLSearchParams(searchParams);
  query.delete("_rsc"); // Added by Next.js
  const path = query.size ? `${pathname}?${query}` : pathname;

  if (!request.cookies.has(tokenCookie) && needsSignIn(pathname)) {
    const url = new URL("/sign-in", request.url);
    url.searchParams.set("returnTo", path);
    return NextResponse.redirect(url);
  }

  // Pages cannot see their own address, so we pass it on
  const headers = new Headers(request.headers);
  headers.set("x-path", path);
  return NextResponse.next({ request: { headers } });
}

export const config = {
  // Every page, but not files such as photos and styles
  matcher: "/((?!_next/|.*\\.).*)",
};
