import { expect, test } from "@playwright/test";
import { signIn, signUp } from "./helpers.js";

test("a client cannot open the dashboard", async ({ page }) => {
  await signIn(page, "client");
  await page.goto("/dashboard");
  await expect(page.getByText("This page is for store staff.")).toBeVisible();
  await expect(page.getByText("Welcome")).toHaveCount(0);
});

test("the menu shows only what the role may open", async ({
  page,
  isMobile,
}) => {
  for (const [role, count] of [
    ["manager", 0],
    ["admin", 1],
  ]) {
    await page.context().clearCookies();
    await signIn(page, role);
    if (isMobile) await page.getByRole("button", { name: "Menu" }).click();
    await expect(page.getByRole("link", { name: "Orders" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Users" })).toHaveCount(count);
  }
});

test("unknown pages, and pages that are not built yet", async ({ page }) => {
  for (const address of ["/nothing", "/dev/components"]) {
    const response = await page.goto(address);
    expect(response.status()).toBe(404);
    await expect(page.getByText("We cannot find this page")).toBeVisible();
  }
});

test("the red number on the cart", async ({ page }) => {
  await signIn(page, "client");
  await expect(page.getByTestId("cart-count")).toHaveText("2");
  await page.context().clearCookies();
  // A new client has no cart, and the API answers 404
  await signUp(page);
  await expect(page.getByTestId("cart-count")).toHaveCount(0);
});

test("the category menu opens and closes", async ({ page, isMobile }) => {
  await page.goto("/");
  const button = isMobile
    ? page.getByRole("button", { name: "Categories", exact: true })
    : page.getByRole("button", { name: "All categories" });
  const link = page.getByRole("link", { name: "Bags one" });
  await button.click();
  await expect(link).toHaveAttribute("href", "/products?subcategory=c2a");
  await page.keyboard.press("Escape");
  await expect(link).toHaveCount(0);
  await button.click();
  await expect(link).toBeVisible();
  await button.click();
  await expect(link).toHaveCount(0);
});

test.describe("languages", () => {
  test("changing it keeps the typed text and the address", async ({ page }) => {
    await page.goto("/sign-up?returnTo=/cart");
    await page.getByLabel("Name").fill("Mona");
    await page.getByRole("button", { name: "Create account" }).click();
    await expect(
      page.getByText("Enter a valid email, such as name@example.com"),
    ).toBeVisible();

    await page.getByRole("button", { name: "العربية" }).click();
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page).toHaveURL("/sign-up?returnTo=/cart");
    await expect(page.getByLabel("الاسم")).toHaveValue("Mona");
    await expect(page.getByText("أدخل بريدًا صحيحًا")).toBeVisible();

    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("lang", "ar");
  });

  test.describe("an Arabic browser", () => {
    test.use({ locale: "ar-EG" });
    test("starts in Arabic", async ({ page }) => {
      await page.goto("/sign-in");
      await expect(page.locator("html")).toHaveAttribute("lang", "ar");
      await expect(
        page.getByRole("heading", { name: "تسجيل الدخول" }),
      ).toBeVisible();
    });
  });
});

test("no page is wider than the screen", async ({ page }) => {
  for (const [address, role] of [
    ["/"],
    ["/sign-in"],
    ["/sign-up"],
    ["/forgot-password"],
    ["/dashboard", "admin"],
  ]) {
    if (role) await signIn(page, role);
    await page.goto(address);
    for (const language of ["العربية", "English"]) {
      await page.getByRole("button", { name: language }).click();
      await expect(page.locator("html")).toHaveAttribute(
        "lang",
        language === "English" ? "en" : "ar",
      );
      const extra = await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      );
      expect(extra, `${address} ${language}`).toBe(0);
    }
  }
});
