"use server";

import { redirect, RedirectType } from "next/navigation";
import { afterSignIn } from "@/lib/access";
import { api } from "@/lib/api";
import { failure } from "@/lib/errors";
import { saveToken } from "@/lib/token";

// Every action returns nothing when it worked, or { error, fields }

// @desc   Sign in, for all roles
// @route  POST /auth/login
export async function signIn({ email, password, returnTo }) {
  let answer;
  try {
    answer = await api("/auth/login", {
      method: "POST",
      body: { email, password },
    });
  } catch (error) {
    // Never say which one is wrong. A password under 6 letters gets a 400
    return error.status === 400
      ? { error: "wrongEmailOrPassword" }
      : failure(error, { 401: "wrongEmailOrPassword" });
  }
  await openSession(answer.token, answer.data.role, returnTo);
}

// @desc   Create a client account, and sign in
// @route  POST /auth/signup
export async function signUp({ returnTo, ...values }) {
  const { name, email, password, passwordConfirm } = values;
  let answer;
  try {
    answer = await api("/auth/signup", {
      method: "POST",
      body: { name, email, password, passwordConfirm },
    });
  } catch (error) {
    return failure(error, { 409: "emailUsed" });
  }
  await openSession(answer.token, answer.data.role, returnTo);
}

// @desc   Recover a password, step 1: send a code to the email
// @route  POST /auth/forgotPassword
export async function sendCode({ email }) {
  try {
    await api("/auth/forgotPassword", { method: "POST", body: { email } });
  } catch (error) {
    return failure(error, { 404: "unknownEmail", 500: "codeNotSent" });
  }
}

// @desc   Step 2: check the code
// @route  POST /auth/verifyResetCode
export async function checkCode({ email, code }) {
  try {
    await api("/auth/verifyResetCode", {
      method: "POST",
      body: { email, code },
    });
  } catch (error) {
    return failure(error, { 404: "wrongCode" });
  }
}

// @desc   Step 3: save the new password, and sign in
// @route  PUT /auth/resetPassword
export async function saveNewPassword({ email, newPassword }) {
  let token, user;
  try {
    const answer = await api("/auth/resetPassword", {
      method: "PUT",
      body: { email, newPassword },
    });
    token = answer.token;
    // This answer has no user, so we ask for the role
    user = (await api("/users/getMe", { token })).data;
  } catch (error) {
    return failure(error, { 400: "codeEnded", 404: "unknownEmail" });
  }
  await openSession(token, user.role);
}

async function openSession(token, role, returnTo) {
  await saveToken(token);
  // "replace": the Back button does not return to the form
  redirect(afterSignIn(role, returnTo), RedirectType.replace);
}
