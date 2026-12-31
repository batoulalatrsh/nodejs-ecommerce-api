import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { ApiError, readError } from "./errors";
import { readToken } from "./token";

const waitTime = 15000;

// @desc The only way to call the backend. Returns the JSON answer,
//       or null when the answer is empty. Throws an ApiError
//
//   api("/products?limit=12")                        everyone
//   api("/cart", { signedIn: true })                 with the user's token
//   api("/cart", { signedIn: true, method: "POST", body: { productId } })
//
//   signedIn  send the token. If the API refuses it, the session ends
//   body      an object, or FormData when there are photos
//   token     send this token instead, without ending the session
//   next      how long Next.js may keep the answer, for data that rarely changes
export async function api(path, options = {}) {
  const { signedIn, method = "GET", body, next } = options;
  const token = options.token || (signedIn && (await readToken()));
  const isForm = body instanceof FormData;

  const requestHeaders = {};
  if (token) requestHeaders.Authorization = `Bearer ${token}`;
  if (body && !isForm) requestHeaders["Content-Type"] = "application/json";

  let response, text;
  try {
    response = await fetch(`${apiAddress()}/api/v1${path}`, {
      method,
      headers: requestHeaders,
      body: isForm ? body : body && JSON.stringify(body),
      signal: AbortSignal.timeout(waitTime),
      ...(next ? { next } : { cache: "no-store" }),
    });
    text = await response.text();
  } catch {
    throw new ApiError(0, "The API did not answer");
  }

  if (response.status === 401 && signedIn) await endSession();
  if (!response.ok) throw readError(response.status, text);
  return text ? JSON.parse(text) : null;
}

function apiAddress() {
  if (!process.env.API_URL) {
    throw new Error("API_URL is missing. Copy .env.example to .env.local");
  }
  return process.env.API_URL.replace(/\/+$/, "");
}

// A page cannot delete a cookie, so a route does it: app/session-ended/route.js
async function endSession() {
  const path = (await headers()).get("x-path") || "/";
  redirect(`/session-ended?returnTo=${encodeURIComponent(path)}`);
}
