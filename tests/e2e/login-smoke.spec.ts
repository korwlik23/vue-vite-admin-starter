import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.route("**/api/v1/auth/session", async (route) => {
    await route.fulfill({ status: 401, body: "" });
  });
});

test("renders the login screen through the running SPA", async ({ page }) => {
  await page.goto("/login", { waitUntil: "networkidle" });

  await expect(
    page.getByRole("heading", { name: "Sign in" }),
  ).toBeVisible();
  await expect(page.getByLabel("Email")).toBeVisible();
  await expect(page.getByLabel("Password")).toBeVisible();
});

test("shows client-side validation for an empty login submission", async ({ page }) => {
  await page.goto("/login", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Sign in" }).click();

  await expect(page.getByRole("alert").filter({ hasText: "Please review" })).toHaveText(
    "Please review the highlighted fields.",
  );
  await expect(page.locator("#login-email-error")).toHaveText("Email is required.");
  await expect(page.locator("#login-password-error")).toHaveText(
    "Password is required.",
  );
});

test("switches the sign-in screen to Thai and remembers the choice", async ({ page }) => {
  await page.goto("/login", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "TH", exact: true }).click();

  await expect(page.getByRole("heading", { name: "เข้าสู่ระบบ" })).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "th");
  await page.reload({ waitUntil: "networkidle" });
  await expect(page.getByLabel("อีเมล")).toBeVisible();
});
