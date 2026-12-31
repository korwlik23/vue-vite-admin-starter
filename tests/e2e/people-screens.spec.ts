import { expect, test } from "@playwright/test";

import { installPeopleAPI } from "./fixtures/people-api";

const screens = [
  { path: "/users", en: "Users", th: "ผู้ใช้", sample: "james.carter@baan.example" },
  { path: "/users/new", en: "Invite user", th: "เชิญผู้ใช้", sample: undefined },
  { path: "/users/user-james/edit", en: "Edit user", th: "แก้ไขผู้ใช้", sample: undefined },
  { path: "/users/user-james/password-reset", en: "Reset password", th: "รีเซ็ตรหัสผ่าน", sample: "james.carter@baan.example" },
  { path: "/users/user-james/providers", en: "Sign-in providers", th: "ผู้ให้บริการเข้าสู่ระบบ", sample: "108204268033311374519" },
  { path: "/authorization/roles", en: "Roles", th: "บทบาท", sample: "publishing.pages.write.own" },
  { path: "/accounts/memberships", en: "Account members", th: "สมาชิกบัญชี", sample: "somchai.w@baan.example" },
  { path: "/profile", en: "Profile", th: "โปรไฟล์", sample: undefined },
  { path: "/notifications", en: "Notifications", th: "การแจ้งเตือน", sample: "Pricing page is waiting for review" },
] as const;

for (const locale of ["en", "th"] as const) {
  test.describe(`people screens (${locale})`, () => {
    test.beforeEach(async ({ page }) => {
      await page.addInitScript((value) => localStorage.setItem("admin.locale", value), locale);
      await installPeopleAPI(page);
    });

    for (const screen of screens) {
      test(`opens ${screen.path}`, async ({ page }) => {
        const failures: string[] = [];
        page.on("pageerror", (error) => failures.push(error.message));
        page.on("console", (message) => { if (message.type() === "warning" && message.text().includes("[Vue warn]")) failures.push(message.text()); });
        await page.goto(screen.path, { waitUntil: "networkidle" });

        await expect(page.locator("main h1")).toContainText(screen[locale]);
        await expect(page.getByRole("alert")).toHaveCount(0);
        if (screen.sample) await expect(page.locator("main")).toContainText(screen.sample);
        expect(failures).toEqual([]);
      });
    }
  });
}

test("the users list opens a person in the side panel", async ({ page }) => {
  await installPeopleAPI(page);
  await page.goto("/users", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "View somchai.w@baan.example" }).click();

  const panel = page.getByRole("complementary", { name: "Selected user" });
  await expect(panel.getByRole("heading", { name: "Somchai Wongsa" })).toBeVisible();
  await expect(panel.getByRole("button", { name: "Enable user" })).toBeVisible();
  await expect(panel.getByRole("link", { name: "Reset password" })).toHaveAttribute("href", "/users/user-somchai/password-reset");
});
