import { expect, test } from "@playwright/test";

import { installContentAPI } from "./fixtures/content-api";

const screens = [
  { path: "/publishing/content", en: "Content", th: "เนื้อหา", sample: "About us" },
  { path: "/publishing/content/content-about?locale=en", en: "Edit content", th: "แก้ไขเนื้อหา", sample: undefined },
  { path: "/publishing/review", en: "Review", th: "รอตรวจ", sample: "Pricing" },
  { path: "/publishing/schedules", en: "Schedules", th: "ตั้งเวลาเผยแพร่", sample: undefined },
  { path: "/publishing/content/content-about/revisions?locale=en", en: "Revision history", th: "ประวัติการแก้ไข", sample: "Tighten the intro paragraph" },
  { path: "/media", en: "Media", th: "สื่อ", sample: "storefront-hero.jpg" },
  { path: "/navigation/menus", en: "Menus", th: "เมนู", sample: "Docs sidebar" },
  { path: "/navigation/menus/menu-header-en", en: "Header", th: "Header", sample: undefined },
  { path: "/discoverability", en: "SEO", th: "SEO", sample: undefined },
  { path: "/discoverability/redirects", en: "Redirects", th: "เปลี่ยนเส้นทาง", sample: "/old-menu" },
] as const;

for (const locale of ["en", "th"] as const) {
  test.describe(`content screens (${locale})`, () => {
    test.beforeEach(async ({ page }) => {
      await page.addInitScript((value) => localStorage.setItem("admin.locale", value), locale);
      await installContentAPI(page);
    });

    for (const screen of screens) {
      test(`opens ${screen.path}`, async ({ page }) => {
        const failures: string[] = [];
        page.on("pageerror", (error) => failures.push(error.message));
        await page.goto(screen.path, { waitUntil: "networkidle" });

        await expect(page.locator("main h1")).toContainText(screen[locale]);
        await expect(page.getByRole("alert").filter({ hasText: /error|ผิดพลาด|could not|ไม่สามารถ/i })).toHaveCount(0);
        if (screen.sample) await expect(page.locator("main")).toContainText(screen.sample);
        expect(failures).toEqual([]);
      });
    }
  });
}

test.describe("content screens on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  for (const path of ["/publishing/review", "/publishing/schedules"]) {
    test(`${path} has a back link to Content`, async ({ page }) => {
      await installContentAPI(page);
      await page.goto(path, { waitUntil: "networkidle" });
      await page.getByRole("link", { name: "Back to Content" }).click();
      await expect(page).toHaveURL(/\/publishing\/content$/);
    });
  }
});
