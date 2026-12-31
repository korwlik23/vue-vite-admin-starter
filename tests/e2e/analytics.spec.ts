import { expect, test } from "@playwright/test";

import { installSystemAPI } from "./fixtures/system-api";

for (const [width, scheme, days] of [[1280, "light", 30], [1280, "dark", 30], [390, "light", 90]] as const)
  test(`the chart reads a day on hover (${width}px, ${scheme}, ${days} days)`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ colorScheme: scheme });
    await installSystemAPI(page);
    await page.goto("/analytics", { waitUntil: "networkidle" });
    await page.getByText(`${days} days`, { exact: true }).click();
    await expect(page.locator(".views-chart__day")).toHaveCount(days);
    await page.locator(".views-chart__day").last().hover();
    await expect(page.getByRole("status")).toContainText("1 Jan");
    const plot = await page.locator(".views-chart__plot").boundingBox();
    const tooltip = await page.getByRole("status").boundingBox();
    expect((tooltip?.x ?? 0) + (tooltip?.width ?? 0)).toBeLessThanOrEqual((plot?.x ?? 0) + (plot?.width ?? 0) + 16);
    if (process.env.REVIEW_DIR) await page.screenshot({ path: `${process.env.REVIEW_DIR}/analytics-${width}-${scheme}.png`, fullPage: true });
  });
