import { expect, test } from "@playwright/test";
import { code, password } from "./fake-api.js";
import {
  accounts,
  alert,
  fillSignIn,
  newEmail,
  signIn,
  signUp,
  tellApi,
  tokenOf,
} from "./helpers.js";

test.describe("sign up", () => {
  test("creates an account and opens the store, signed in", async ({
    page,
  }) => {
    await signUp(page);
    expect(await tokenOf(page)).toBeTruthy();
    await page.goto("/sign-up");
    await expect(page).toHaveURL("/");
  });

  test("shows errors under their fields and keeps the text", async ({
    page,
  }) => {
    await page.goto("/sign-up");
    await page.getByLabel("Name").fill("Mona");
    await page.getByLabel("Email").fill(accounts.client);
    await page.getByLabel("Password", { exact: true }).fill("pass$word");
    await page.getByRole("button", { name: "Create account" }).click();
    await expect(page.getByText("Do not use the $ sign")).toBeVisible();
    await expect(page.getByText("The passwords do not match")).toBeVisible();

    // This one comes from the API
    await page.getByLabel("Password", { exact: true }).fill(password);
    await page.getByLabel("Password again").fill(password);
    await page.getByRole("button", { name: "Create account" }).click();
    await expect(page.getByLabel("Email")).toHaveAccessibleDescription(
      "This email already has an account. Sign in instead.",
    );
    await expect(page.getByLabel("Name")).toHaveValue("Mona");
  });
});

test.describe("sign in", () => {
  test("clients go to the store, staff to the dashboard", async ({
    browser,
  }) => {
    for (const [role, address] of [
      ["client", "/"],
      ["manager", "/dashboard"],
      ["admin", "/dashboard"],
    ]) {
      const page = await browser.newPage();
      await signIn(page, role);
      await expect(page).toHaveURL(address);
      await page.close();
    }
  });

  test("wrong password, or a short one: the same message", async ({ page }) => {
    await page.goto("/sign-in");
    for (const typed of ["wrong-password", "abc"]) {
      await fillSignIn(page, accounts.client, typed);
      await expect(alert(page, "Wrong email or password")).toBeVisible();
      await expect(page.getByLabel("Email")).toHaveValue(accounts.client);
      await page.reload();
    }
    expect(await tokenOf(page)).toBeUndefined();
  });

  test("the API does not answer", async ({ page }) => {
    await page.goto("/sign-in");
    await fillSignIn(page, "offline@example.com");
    await expect(alert(page, "We cannot reach the store")).toBeVisible();
  });

  test("a slow connection does not lose the typed text", async ({ page }) => {
    let letScriptsLoad;
    const wait = new Promise((resolve) => (letScriptsLoad = resolve));
    await page.route(/\.js(\?|$)/, async (route) => {
      await wait;
      await route.continue();
    });
    await page.goto("/sign-in", { waitUntil: "commit" });
    await page.getByLabel("Email").fill(accounts.client);
    await page.getByLabel("Password", { exact: true }).fill(password);
    await page.getByLabel("Password", { exact: true }).press("Enter");

    letScriptsLoad();
    await expect(page.getByRole("button", { name: "Sign in" })).toBeEnabled();
    await expect(page.getByLabel("Email")).toHaveValue(accounts.client);
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page).toHaveURL("/");
  });

  test("goes back to the page that asked for it", async ({ page }) => {
    await page.goto("/dashboard?from=email");
    await expect(page).toHaveURL(/\/sign-in\?returnTo=/);
    await expect(page.getByText("Sign in to continue.")).toBeVisible();
    await fillSignIn(page, accounts.manager);
    await expect(page).toHaveURL("/dashboard?from=email");
  });

  test("never sends anyone to another site", async ({ page }) => {
    await signIn(page, "client", "https://example.com/");
    await expect(page).toHaveURL("/");
  });

  test("the token stays away from the page", async ({ page }) => {
    await signIn(page, "manager");
    const token = await tokenOf(page);
    expect(token).toMatchObject({
      httpOnly: true,
      secure: true,
      sameSite: "Lax",
    });

    const visible = await page.evaluate(() =>
      [
        document.documentElement.outerHTML,
        document.cookie,
        location.href,
        JSON.stringify(localStorage),
        JSON.stringify(sessionStorage),
      ].join(),
    );
    expect(visible).not.toContain(token.value);
    expect(await (await page.request.get("/dashboard")).text()).not.toContain(
      token.value,
    );
  });
});

test.describe("sign out and ended sessions", () => {
  test("sign out forgets the token", async ({ page }) => {
    await signIn(page, "manager");
    await page.getByRole("button", { name: "Account of Omar Ali" }).click();
    await page.getByRole("menuitem", { name: "Sign out" }).click();
    await expect(page).toHaveURL("/");
    expect(await tokenOf(page)).toBeUndefined();
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/sign-in/);
  });

  test("a refused token: sign in again, then back", async ({ page }) => {
    await signIn(page, "manager");
    await tellApi(page, "refuse");
    await page.goto("/dashboard");
    await expect(page.getByText("Please sign in again.")).toBeVisible();
    expect(await tokenOf(page)).toBeUndefined();
    await fillSignIn(page, accounts.manager);
    await expect(page).toHaveURL("/dashboard");
  });

  test("a refused token on a public page: stay there as a guest", async ({
    page,
  }) => {
    await signUp(page);
    await tellApi(page, "refuse");
    await page.goto("/");
    await expect(page).toHaveURL("/");
    expect(await tokenOf(page)).toBeUndefined();
  });

  test("a link to /session-ended signs nobody out", async ({ page }) => {
    await signIn(page, "client");
    await page.goto("/session-ended?returnTo=/");
    await expect(page).toHaveURL("/");
    expect(await tokenOf(page)).toBeTruthy();
  });

  test("the API is off: keep the session and try again", async ({ page }) => {
    await signIn(page, "manager");
    await tellApi(page, "silence");
    await page.goto("/dashboard");
    await expect(page.getByText("Something went wrong")).toBeVisible();
    expect(await tokenOf(page)).toBeTruthy();

    await tellApi(page, "answer");
    await page.getByRole("button", { name: "Try again" }).click();
    await expect(page.getByText("Welcome, Omar Ali")).toBeVisible();
  });
});

test("recover a password", async ({ page }) => {
  const email = await signUp(page);
  await page.context().clearCookies({ name: "olea_token" });
  await page.goto("/sign-in");
  await page.getByRole("link", { name: "Forgot your password?" }).click();
  await expect(
    page.getByRole("heading", { name: "Recover your password" }),
  ).toBeVisible();

  await page.getByLabel("Email").fill(newEmail());
  await page.getByRole("button", { name: "Send the code" }).click();
  await expect(alert(page, "No account uses this email.")).toBeVisible();
  await page.getByLabel("Email").fill(email);
  await page.getByRole("button", { name: "Send the code" }).click();

  await expect(page.getByText(`We sent it to ${email}`)).toBeVisible();
  await expect(
    page.getByText(/The code works for (10:00|9:\d\d)/),
  ).toBeVisible();
  await page.getByLabel("6-digit code").fill("000000");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(alert(page, "This code is wrong or has ended.")).toBeVisible();
  await page.getByLabel("6-digit code").fill(code);
  await page.getByRole("button", { name: "Continue" }).click();

  await page.getByLabel("New password", { exact: true }).fill("new-secret");
  await page.getByLabel("New password again").fill("new-secret");
  await page.getByRole("button", { name: "Save and sign in" }).click();
  await expect(page).toHaveURL("/");
  expect(await tokenOf(page)).toBeTruthy();

  await page.context().clearCookies({ name: "olea_token" });
  await page.goto("/sign-in");
  await fillSignIn(page, email, "new-secret");
  await expect(page).toHaveURL("/");
});
