import { expect, test } from "@playwright/test";

import { installAuthenticatedAdminAPI } from "./fixtures/admin-api";

test.beforeEach(async ({ page }) => {
  await installAuthenticatedAdminAPI(page);
  await page.goto("/ui-components", { waitUntil: "networkidle" });
});

test("section links stop below the sticky header", async ({ page }) => {
  await page.getByRole("navigation", { name: "On this page" }).getByRole("link", { name: "Data" }).click();
  const heading = page.getByRole("heading", { name: "Data", exact: true });
  await expect(heading).toBeInViewport();
  await expect(page).toHaveURL(/#ui-data$/);
  expect((await heading.boundingBox())?.y).toBeGreaterThan(100);
});

test("a menu works from the keyboard", async ({ page }) => {
  await page.getByRole("button", { name: "More actions" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("menu")).toBeVisible();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(page.getByText("Last action: Duplicate")).toBeVisible();
});

test("a dialog takes focus, and Escape gives it back", async ({ page }) => {
  const opener = page.getByRole("button", { name: "Dialog", exact: true });
  await opener.click();
  const dialog = page.getByRole("dialog", { name: "Rename category" });
  await expect(dialog).toBeVisible();
  expect(await dialog.evaluate((node) => node.contains(document.activeElement))).toBe(true);
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
});

test("a confirmation starts on Cancel and then reports the result", async ({ page }) => {
  await page.getByRole("button", { name: "Confirm delete" }).click();
  const dialog = page.getByRole("alertdialog");
  await expect(dialog.getByRole("button", { name: "Cancel" })).toBeFocused();
  await dialog.getByRole("button", { name: "Delete page" }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByText("Example finished, nothing was deleted")).toBeVisible();
});

test("the side panel and the popover open and close", async ({ page }) => {
  await page.getByRole("button", { name: "Side panel" }).click();
  const drawer = page.getByRole("dialog", { name: "Member details" });
  await expect(drawer).toBeVisible();
  await drawer.getByRole("button", { name: "Close" }).first().click();
  await expect(drawer).toBeHidden();
  await page.getByRole("button", { name: "Popover" }).click();
  await page.getByRole("dialog", { name: "Popover" }).getByRole("button", { name: "Apply" }).click();
  await expect(page.getByRole("dialog", { name: "Popover" })).toBeHidden();
});

test("the combobox filters while typing", async ({ page }) => {
  const input = page.getByRole("combobox", { name: "Time zone" });
  await expect(input).toHaveValue("Bangkok");
  await input.fill("tok");
  await expect(page.getByRole("listbox").getByRole("option")).toHaveCount(1);
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(input).toHaveValue("Tokyo");
});

test("tags, number, code and date inputs take values", async ({ page }) => {
  const tags = page.locator("#showcase-tags");
  await tags.fill("pinia");
  await tags.press("Enter");
  await expect(page.getByRole("button", { name: "Remove pinia" })).toBeVisible();

  const copies = page.getByLabel("Copies");
  await page.locator(".ui-number", { has: copies }).getByRole("button", { name: "Increase" }).click();
  await expect(copies).toHaveValue("3");

  const code = page.getByRole("group", { name: "Sign-in code" });
  await code.getByLabel("Digit 1 of 6").focus();
  await page.keyboard.type("123456");
  await expect(code.getByLabel("Digit 6 of 6")).toHaveValue("6");

  const day = page.getByLabel("Publish date");
  await expect(day).toContainText("15 January 2027");
  await day.click();
  await expect(page.getByRole("dialog", { name: "Choose a date" })).toContainText("January 2027");
  await page.getByRole("button", { name: /20 January 2027/ }).click();
  await expect(day).toContainText("20 January 2027");
});

test("tabs switch panels, and the table sorts and selects", async ({ page }) => {
  await page.getByRole("tab", { name: /History/ }).click();
  await expect(page.getByRole("tabpanel")).toContainText("Three earlier versions.");

  const table = page.getByRole("table", { name: "Data table" });
  await expect(table.getByRole("rowheader").first()).toHaveText("Home");
  await table.getByRole("button", { name: "Visits" }).click();
  await expect(table.getByRole("rowheader").first()).toHaveText("About");
  await table.getByRole("checkbox", { name: "Select all" }).check();
  await expect(page.getByText("3 selected")).toBeVisible();
});

test("a plain select opens a list styled like the other menus and works from the keyboard", async ({ page }) => {
  const select = page.locator("#showcase-locale");
  await select.evaluate((node) => node.scrollIntoView({ block: "center" }));
  await select.click();
  const option = select.locator("option").nth(1);
  await expect(option).toBeVisible();
  expect((await option.boundingBox())?.height).toBeGreaterThanOrEqual(40);
  // Opens downwards while there is room, like the combobox.
  expect((await option.boundingBox())?.y).toBeGreaterThan((await select.boundingBox())?.y ?? Infinity);
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(select).toHaveValue("th");
});

test("a digit deleted from the middle of a code leaves a gap to fill", async ({ page }) => {
  const box = (position: number) => page.getByRole("group", { name: "Sign-in code" }).getByLabel(`Digit ${position} of 6`);
  await box(1).click();
  await page.keyboard.type("123456");
  await box(3).click();
  await page.keyboard.press("Backspace");
  await expect(box(3)).toHaveValue("");
  await expect(box(4)).toHaveValue("4");
  await page.keyboard.type("9");
  for (const [index, digit] of ["1", "2", "9", "4", "5", "6"].entries()) await expect(box(index + 1)).toHaveValue(digit);
});

test("a date with a time can be changed and cleared", async ({ page }) => {
  const field = page.locator(".ui-field", { has: page.locator("#showcase-publish-at") });
  await field.getByLabel("Hour").selectOption("17");
  await page.locator("#showcase-publish-at").click();
  await page.getByRole("dialog").getByText("20", { exact: true }).click();
  await expect(page.locator("#showcase-publish-at")).toContainText("20 January 2027");
  await expect(field.getByLabel("Hour")).toHaveValue("17");
  await field.getByRole("button", { name: "Clear" }).click();
  await expect(page.locator("#showcase-publish-at")).toBeFocused();
  await expect(field.getByLabel("Hour")).toBeDisabled();
});
