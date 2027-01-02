import { expect, test } from "@playwright/test";

import { installSystemAPI } from "./fixtures/system-api";

const screens = [
  { path: "/localization/locales", en: "Languages", th: "ภาษา", sample: "English (UK)" },
  { path: "/localization/catalog", en: "Translations", th: "คำแปล", sample: "footer.copyright" },
  { path: "/settings", en: "Settings", th: "ตั้งค่า", sample: "media.max_upload_mb" },
  { path: "/operations/modules", en: "Modules", th: "โมดูล", sample: "discoverability" },
  { path: "/operations/jobs", en: "Background jobs", th: "งานเบื้องหลัง", sample: "unsupported format (HEIC)" },
  { path: "/audit/events", en: "Audit log", th: "บันทึกการใช้งาน", sample: "authorization.role.updated" },
  { path: "/search", en: "Search", th: "ค้นหาเนื้อหา", sample: "40" },
  { path: "/import-export", en: "Import and export", th: "นำเข้าและส่งออก", sample: undefined },
  { path: "/analytics", en: "Statistics", th: "สถิติการเข้าชม", sample: "6,120" },
  { path: "/webhooks", en: "Webhooks", th: "Webhooks", sample: "https://hooks.baan.example/content" },
  // The showcase shows one example alert, and field errors on every kind of input.
  { path: "/ui-components", en: "UI components", th: "คอมโพเนนต์ UI", sample: undefined, alerts: 9 },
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

test("turning a language off asks first, and Cancel changes nothing", async ({ page }) => {
  await installSystemAPI(page);
  const writes: string[] = [];
  page.on("request", (request) => { if (request.method() !== "GET") writes.push(request.url()); });
  await page.goto("/localization/locales", { waitUntil: "networkidle" });
  const turnOff = page.getByRole("button", { name: "Turn off ไทย" });

  await turnOff.click();
  const dialog = page.getByRole("alertdialog", { name: "Turn off ไทย?" });
  await expect(dialog).toContainText("It disappears from the site and the language switcher.");
  await dialog.getByRole("button", { name: "Cancel" }).click();
  await expect(dialog).toBeHidden();
  await expect(turnOff).toBeFocused();
  expect(writes).toEqual([]);

  await turnOff.click();
  await dialog.getByRole("button", { name: "Turn off" }).click();
  await expect(dialog).toBeHidden();
  await expect.poll(() => writes.length).toBe(1);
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

test.describe("phones use the iOS-style layout", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test("the tab bar replaces the sidebar and a section opens its menu", async ({ page }) => {
    await installSystemAPI(page);
    await page.goto("/", { waitUntil: "networkidle" });

    const tabs = page.getByRole("navigation", { name: "Sections" });
    await expect(tabs).toBeVisible();
    await expect(page.locator(".admin-shell__aside")).toBeHidden();
    await tabs.getByRole("link", { name: "System" }).click();
    await expect(page).toHaveURL(/\/m\/system$/);
    await page.getByRole("link", { name: "Languages" }).click();
    await expect(page.getByRole("link", { name: "Back to System" })).toBeVisible();
  });

  test("the tab bar stays pinned to the bottom of the screen while the page scrolls", async ({ page }) => {
    await installSystemAPI(page);
    await page.goto("/operations/jobs", { waitUntil: "networkidle" });

    const tabs = page.getByRole("navigation", { name: "Sections" });
    const height = page.viewportSize()?.height ?? 0;
    expect(await page.evaluate(() => document.documentElement.scrollHeight > window.innerHeight)).toBe(true);
    for (const y of [0, 300]) {
      await page.evaluate((top) => window.scrollTo(0, top), y);
      const box = await tabs.boundingBox();
      expect(Math.round((box?.y ?? 0) + (box?.height ?? 0))).toBe(height);
    }
  });

  test("a language's actions open in an action sheet without Turn off for the default", async ({ page }) => {
    await installSystemAPI(page);
    await page.goto("/localization/locales", { waitUntil: "networkidle" });

    await page.getByRole("button", { name: "English" }).first().click();
    const sheet = page.getByRole("dialog");
    await expect(sheet).toBeVisible();
    await expect(sheet.getByRole("button", { name: "Turn off" })).toHaveCount(0);
    await sheet.getByRole("button", { name: "Cancel" }).click();
    await expect(sheet).toBeHidden();
  });
});
