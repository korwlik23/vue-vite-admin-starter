import { expect, test } from "@playwright/test";

import { installSystemAPI } from "./fixtures/system-api";

const base = {
  id: "i1", overwrite: false, checksum: "a".repeat(64), failure: "",
  created_at: "2027-01-01T00:00:00Z", updated_at: "2027-01-01T00:00:00Z", expires_at: "2027-01-02T00:00:00Z",
  totals: { create: 2, conflict: 1, blocked: 1, unchanged: 9 },
  report: [
    { section: "content", key: "services (th)", outcome: "create", note: "images_missing" },
    { section: "content", key: "about (en)", outcome: "conflict", note: "goes_offline" },
    { section: "menus", key: "primary (th)", outcome: "create" },
    { section: "media", key: "a-very-long-file-name-from-the-old-website-without-any-spaces.jpg", outcome: "blocked", note: "file_needed" },
  ],
};

for (const width of [1280, 390]) {
  test(`an import shows its report before it runs (${width}px)`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await installSystemAPI(page);
    let confirmed: unknown;
    await page.route("**/api/v1/import-export/imports**", async (route) => {
      const request = route.request();
      if (request.url().endsWith("/confirm")) {
        confirmed = request.postDataJSON();
        return route.fulfill({ status: 202, json: { ...base, status: "queued" } });
      }
      return route.fulfill(request.method() === "POST"
        ? { status: 201, json: { ...base, status: "reviewed" } }
        : { status: 200, json: { ...base, status: "done" } });
    });
    await page.goto("/import-export", { waitUntil: "networkidle" });
    await page.getByLabel("Export file").setInputFiles({ name: "export.json", mimeType: "application/json", buffer: Buffer.from("{}") });

    await expect(page.getByText("Nothing is saved yet")).toBeVisible();
    await expect(page.getByRole("radio", { name: "Keep what is here" })).toBeChecked();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    if (process.env.REVIEW_DIR) await page.screenshot({ path: `${process.env.REVIEW_DIR}/import-export-${width}.png`, fullPage: true });

    await page.getByRole("radio", { name: /^Replace/ }).check();
    await page.getByRole("button", { name: "Import now" }).click();
    await expect(page.getByText("Import finished")).toBeVisible();
    expect(confirmed).toEqual({ overwrite: true });
  });
}
