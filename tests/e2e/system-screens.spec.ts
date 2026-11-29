import { expect, test } from "@playwright/test";

import { installSystemAPI } from "./fixtures/system-api";

const screens = [
  { path: "/localization/locales", en: "Languages", th: "ภาษา", sample: "English (UK)" },
  { path: "/localization/catalog", en: "Translations", th: "คำแปล", sample: "footer.copyright" },
  { path: "/settings", en: "Settings", th: "ตั้งค่า", sample: "media.max_upload_mb" },
  { path: "/operations/modules", en: "Modules", th: "โมดูล", sample: "discoverability" },
  { path: "/operations/jobs", en: "Background jobs", th: "งานเบื้องหลัง", sample: "unsupported format (HEIC)" },
  { path: "/audit/events", en: "Audit log", th: "บันทึกการใช้งาน", sample: "authorization.role.updated" },
  // The showcase renders one example field error on purpose.
  { path: "/ui-components", en: "UI components", th: "คอมโพเนนต์ UI", sample: undefined, alerts: 1 },
] as const;

for (const locale of ["en", "th"] as const) {
  test.describe(`system screens (${locale})`, () => {
    test.beforeEach(async ({ page }) => {
      await page.addInitScript((value) => localStorage.setItem("admin.locale", value), locale);
      await installSystemAPI(page);
    });

    for (const screen of screens) {
      test(`opens ${screen.path}`, async ({ page }) => {
        const failures: string[] = [];
        page.on("pageerror", (error) => failures.push(error.message));
        page.on("console", (message) => { if (message.type() === "warning" && message.text().includes("[Vue warn]")) failures.push(message.text()); });
        await page.goto(screen.path, { waitUntil: "networkidle" });

        await expect(page.locator("main h1")).toContainText(screen[locale]);
        await expect(page.getByRole("alert")).toHaveCount("alerts" in screen ? screen.alerts : 0);
        if (screen.sample) await expect(page.locator("main")).toContainText(screen.sample);
        expect(failures).toEqual([]);
      });
    }
  });
}

test("the default language offers no way to turn it off", async ({ page }) => {
  await installSystemAPI(page);
  await page.goto("/localization/locales", { waitUntil: "networkidle" });

  await expect(page.getByRole("button", { name: "Turn off English", exact: true })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Turn off ไทย" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Show English (UK) in the language switcher" })).toHaveCount(0);
});

test("the audit log never shows an email even if the API sends one", async ({ page }) => {
  await installSystemAPI(page);
  await page.goto("/audit/events", { waitUntil: "networkidle" });

  await expect(page.locator("main")).toContainText("identity.user.disabled");
  await expect(page.locator("main")).not.toContainText("somchai.w@baan.example");
});

test("no system screen scrolls sideways on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => localStorage.setItem("admin.locale", "th"));
  await installSystemAPI(page);
  for (const screen of screens) {
    await page.goto(screen.path, { waitUntil: "networkidle" });
    const width = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(width, screen.path).toBeLessThanOrEqual(390);
  }
});
