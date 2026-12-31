import { expect, test } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";

import { installContentAPI } from "./fixtures/content-api";

const output = resolve(process.cwd(), "..", "tmp", "ui-review", "admin");

for (const { name, width, locale, title } of [
  { name: "desktop", width: 1440, locale: "en", title: "Edit content" },
  { name: "phone", width: 390, locale: "th", title: "แก้ไขเนื้อหา" },
]) {
  test(`an editor fills in every kind of block (${name})`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.addInitScript((value) => localStorage.setItem("admin.locale", value), locale);
    await installContentAPI(page);
    await page.goto("/publishing/content/content-about?locale=en", { waitUntil: "networkidle" });
    await expect(page.locator("main h1")).toContainText(title);

    const start = await page.locator(".block-card").count();
    for (const type of ["callout", "steps", "comparison", "image"]) {
      await page.locator("#new-block-type").selectOption(type);
      await page.getByTestId("add-block").click();
    }
    await page.locator(`#block-${start}-heading`).fill("Before you visit");
    await page.locator(`#block-${start}-body`).fill("Call us first.");
    await page.locator(`#block-${start + 1}-steps`).fill("Book a table\nCome in");
    await page.locator(`#block-${start + 2}-column-0`).fill("Lunch");
    await page.locator(`#block-${start + 2}-row-0`).fill("Price");
    const image = page.locator(`#block-${start + 3}-image`);
    await expect(image.locator("option")).not.toHaveCount(1);
    await image.selectOption({ index: 1 });
    await page.locator(`#block-${start + 3}-alt`).fill("The front of the shop");

    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.evaluate(() => { (document.activeElement as HTMLElement | null)?.blur(); scrollTo(0, 0); });
    await mkdir(output, { recursive: true });
    await page.screenshot({ path: resolve(output, `block-editor-${name}.png`), fullPage: true, animations: "disabled" });
  });
}
