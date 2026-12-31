import { expect } from "@playwright/test";
import { password, port } from "./fake-api.js";

export const accounts = {
  client: "sara@example.com",
  manager: "manager@example.com",
  admin: "admin@example.com",
};

// A new address for every test, because tests run at the same time
let count = 0;
export const newEmail = () =>
  `test-${process.pid}-${Date.now()}-${++count}@example.com`;

export async function signIn(page, role, returnTo) {
  const query = returnTo ? `?returnTo=${encodeURIComponent(returnTo)}` : "";
  await page.goto(`/sign-in${query}`);
  await fillSignIn(page, accounts[role]);
  await expect(page).not.toHaveURL(/sign-in/);
}

export async function fillSignIn(page, email, typed = password) {
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(typed);
  await page.getByRole("button", { name: "Sign in" }).click();
}

// @desc A new client account, open on the home page
export async function signUp(page, email = newEmail()) {
  await page.goto("/sign-up");
  await page.getByLabel("Name").fill("Mona Hassan");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByLabel("Password again").fill(password);
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL("/");
  return email;
}

export async function tokenOf(page) {
  const cookies = await page.context().cookies();
  return cookies.find((cookie) => cookie.name === "olea_token");
}

// @desc refuse, silence or answer: see "controls" in fake-api.js
export async function tellApi(page, what) {
  const { value } = await tokenOf(page);
  await fetch(`http://localhost:${port}/api/v1/${what}`, {
    method: "POST",
    body: JSON.stringify({ token: value }),
  });
}

// "Notice" and Next.js also use role="alert", so look for the text
export const alert = (page, text) =>
  page.getByRole("alert").filter({ hasText: text });
