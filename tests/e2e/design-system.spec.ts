import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

import { expect, test, type Page } from "@playwright/test";

import { installAuthenticatedAdminAPI } from "./fixtures/admin-api";

const reviewRoot = resolve(process.cwd(), "..", "tmp", "ui-review");
const widths = [320, 375, 768, 1440] as const;
const themes = ["light", "dark"] as const;
const views = [
  { name: "showcase", path: "/ui-components" },
  { name: "role", path: "/authorization/roles" },
  { name: "shell", path: "/" },
] as const;

interface VisualAudit {
  surface: (typeof views)[number]["name"];
  viewport: number;
  theme: (typeof themes)[number];
  locale: "en";
  direction: "ltr";
  artifact: string;
  textContrast: number;
  actionContrast: number;
  actionTextContrast: number;
  focusContrast: number;
  focusRingColor: string;
  focusRingBackground: string;
  focusIndicator: string;
  focusVisible: boolean;
  horizontalOverflowPx: number;
  minTouchTarget: number;
  failures: string[];
}

test.beforeEach(async ({ page }) => {
  await installAuthenticatedAdminAPI(page);
});

test("renders permission-filtered shell with exact navigation and visible focus", async ({ page }) => {
  await page.goto("/ui-components", { waitUntil: "networkidle" });

  await expect(page.getByRole("heading", { name: "UI Components" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Dashboard", exact: true })).not.toHaveAttribute("aria-current", "page");
  await expect(page.getByRole("link", { name: "UI Components", exact: true })).toHaveAttribute("aria-current", "page");
  await expect(page.getByRole("link", { name: "Roles" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Users" })).toHaveCount(0);

  await page.keyboard.press("Tab");
  await expect(page.locator(":focus-visible")).toBeVisible();
});

test("keeps mobile navigation operable with touch-sized controls", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/ui-components", { waitUntil: "networkidle" });

  // Phones use an iOS-style bottom tab bar instead of the sidebar drawer.
  const tabs = page.getByRole("navigation", { name: "Sections" });
  await expect(tabs).toBeVisible();
  const systemTab = tabs.getByRole("link", { name: "System" });
  await expect(systemTab).toHaveAttribute("aria-current", "page");
  const box = await systemTab.boundingBox();
  expect(box?.width).toBeGreaterThanOrEqual(44);
  expect(box?.height).toBeGreaterThanOrEqual(44);

  await page.goto("/m/system", { waitUntil: "networkidle" });
  const link = page.locator("main").getByRole("link", { name: "UI Components" });
  await expect(link).toBeVisible();
  const linkBox = await link.boundingBox();
  expect(linkBox?.height).toBeGreaterThanOrEqual(44);
});

test("desktop text uses the bundled Thai and Latin font and headings stand out", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/ui-components", { waitUntil: "networkidle" });

  const loaded = await page.evaluate(async () => {
    const faces = await Promise.all([
      document.fonts.load('400 16px "Anuphan Variable"', "Admin"),
      document.fonts.load('600 16px "Anuphan Variable"', "หลังบ้าน"),
    ]);
    return faces.map((face) => face.length);
  });
  expect(loaded.every((count) => count > 0)).toBe(true);
  expect(await page.locator("body").evaluate((body) => getComputedStyle(body).fontFamily)).toContain("Anuphan Variable");

  // Tailwind resets headings to normal weight; base.css has to put it back.
  for (const heading of [page.locator("main h1"), page.locator("main .ui-card h2").first()]) {
    expect(Number(await heading.evaluate((node) => getComputedStyle(node).fontWeight))).toBeGreaterThanOrEqual(600);
  }
});

test("captures the Admin visual approval matrix and records its audits", async ({
  page,
}) => {
  test.setTimeout(300_000);
  const output = resolve(reviewRoot, "admin");
  await mkdir(output, { recursive: true });
  const audits: VisualAudit[] = [];

  for (const theme of themes) {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });
      for (const view of views) {
        await page.goto(view.path, { waitUntil: "networkidle" });
        await page.evaluate(async () => {
          await document.fonts.ready;
        });
        await expect(page.locator("body")).toBeVisible();

        const artifactName = `${view.name}-${width}-${theme}-en-ltr.png`;
        const audit = await auditPage(
          page,
          view.name,
          width,
          theme,
          artifactName,
        );
        audits.push(audit);
        await page.evaluate(() =>
          (document.activeElement as HTMLElement | null)?.blur(),
        );
        await page.screenshot({
          path: resolve(output, artifactName),
          fullPage: true,
          animations: "disabled",
          caret: "hide",
          scale: "css",
        });
      }
    }
  }

  await writeFile(
    resolve(output, "metrics.json"),
    `${JSON.stringify(audits, null, 2)}\n`,
    "utf8",
  );
  await writeAdminIndex(audits);

  const failures = audits.flatMap(({ artifact, failures: rowFailures }) =>
    rowFailures.map((failure) => `${artifact}: ${failure}`),
  );
  expect(failures, failures.join("\n")).toEqual([]);

  const index = await readFile(resolve(reviewRoot, "INDEX.md"), "utf8");
  expect(index).toContain("Admin visual approval matrix");
  expect(index).toContain("showcase-320-light-en-ltr.png");
});

async function auditPage(
  page: Page,
  surface: VisualAudit["surface"],
  viewport: number,
  theme: VisualAudit["theme"],
  artifactName: string,
): Promise<VisualAudit> {
  await page.keyboard.press("Tab");
  await page.evaluate(
    () =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      ),
  );
  const visualState = await page.evaluate(() => {
    const rootStyle = getComputedStyle(document.documentElement);
    const bodyStyle = getComputedStyle(document.body);
    const focus = document.querySelector(
      ":focus-visible",
    ) as HTMLElement | null;
    const focusStyle = focus ? getComputedStyle(focus) : null;
    const shadowColor =
      focusStyle?.boxShadow.match(/rgba?\([^)]*\)|#[0-9a-f]{3,8}/i)?.[0] ??
      "transparent";
    const outlineVisible =
      focusStyle !== null &&
      focusStyle.outlineStyle !== "none" &&
      Number.parseFloat(focusStyle.outlineWidth) > 0 &&
      focusStyle.outlineColor !== "rgba(0, 0, 0, 0)";
    const indicatorColor = outlineVisible
      ? focusStyle.outlineColor
      : shadowColor;
    let backgroundElement: HTMLElement | null =
      focus?.parentElement ?? document.body;
    let focusBackground = "";
    while (backgroundElement !== null) {
      const background = getComputedStyle(backgroundElement).backgroundColor;
      if (background !== "rgba(0, 0, 0, 0)") {
        focusBackground = background;
        break;
      }
      backgroundElement = backgroundElement.parentElement;
    }
    if (focusBackground === "") focusBackground = bodyStyle.backgroundColor;
    const targets = Array.from(
      document.querySelectorAll<HTMLElement>(
        'nav a, nav button, [aria-label="Toggle navigation"], .ui-button, .ui-input, .ui-select, .ui-textarea, .ui-checkbox, .ui-radio',
      ),
    ).filter((element) => {
      const style = getComputedStyle(element);
      return (
        element.getClientRects().length > 0 &&
        style.visibility !== "hidden" &&
        style.display !== "none"
      );
    });
    const sizes = targets.map((element) => {
      const rect = element.getBoundingClientRect();
      return { width: rect.width, height: rect.height };
    });
    const overflow = Math.max(
      0,
      document.documentElement.scrollWidth - window.innerWidth,
      document.body.scrollWidth - window.innerWidth,
    );
    const shadowVisible =
      focusStyle !== null &&
      focusStyle.boxShadow !== "none" &&
      shadowColor !== "transparent";

    return {
      textForeground: bodyStyle.color,
      textBackground: bodyStyle.backgroundColor,
      actionForeground: rootStyle.getPropertyValue("--color-action").trim(),
      actionBackground: rootStyle.getPropertyValue("--color-canvas").trim(),
      actionText: rootStyle.getPropertyValue("--color-text-inverse").trim(),
      focusForeground: indicatorColor,
      focusBackground,
      focusIndicator:
        focus === null || focusStyle === null
          ? "none"
          : `${focus.tagName.toLowerCase()}.${String(focus.className).trim().replace(/\s+/g, ".")} outline=${focusStyle.outlineStyle}/${focusStyle.outlineWidth}/${focusStyle.outlineColor} box-shadow=${focusStyle.boxShadow} color=${focusStyle.color} background=${focusStyle.backgroundColor}`,
      focusVisible: outlineVisible || shadowVisible,
      horizontalOverflowPx: overflow,
      minTouchTarget:
        sizes.length === 0
          ? 0
          : Math.min(...sizes.flatMap(({ width, height }) => [width, height])),
      undersizedTargets: sizes.filter(
        ({ width, height }) => width < 44 || height < 44,
      ).length,
    };
  });

  const textContrast = round(
    contrastRatio(visualState.textForeground, visualState.textBackground),
  );
  const actionContrast = round(
    contrastRatio(visualState.actionForeground, visualState.actionBackground),
  );
  const actionTextContrast = round(
    contrastRatio(visualState.actionText, visualState.actionForeground),
  );
  const focusContrast = round(
    compositedContrastRatio(
      visualState.focusForeground,
      visualState.focusBackground,
    ),
  );
  const failures: string[] = [];
  if (textContrast < 4.5)
    failures.push(`primary text/background ${textContrast}:1 < 4.5:1`);
  if (actionContrast < 3)
    failures.push(`action/background ${actionContrast}:1 < 3:1`);
  if (actionTextContrast < 4.5)
    failures.push(`action label/background ${actionTextContrast}:1 < 4.5:1`);
  if (focusContrast < 3)
    failures.push(`focus ring/background ${focusContrast}:1 < 3:1`);
  if (!visualState.focusVisible)
    failures.push("keyboard focus indicator is not visible");
  if (visualState.horizontalOverflowPx > 0)
    failures.push(`horizontal overflow ${visualState.horizontalOverflowPx}px`);
  if (visualState.minTouchTarget < 44)
    failures.push(
      `smallest visible touch target ${round(visualState.minTouchTarget)}px < 44px`,
    );
  if (visualState.undersizedTargets > 0)
    failures.push(
      `${visualState.undersizedTargets} visible interactive targets are below 44px`,
    );

  return {
    surface,
    viewport,
    theme,
    locale: "en",
    direction: "ltr",
    artifact: `admin/${artifactName}`,
    textContrast,
    actionContrast,
    actionTextContrast,
    focusContrast,
    focusRingColor: visualState.focusForeground,
    focusRingBackground: visualState.focusBackground,
    focusIndicator: visualState.focusIndicator,
    focusVisible: visualState.focusVisible,
    horizontalOverflowPx: visualState.horizontalOverflowPx,
    minTouchTarget: round(visualState.minTouchTarget),
    failures,
  };
}

async function writeAdminIndex(audits: VisualAudit[]): Promise<void> {
  const rows = audits.map((audit) => renderRow(audit)).join("\n");
  const index = [
    "# UI Review Artifact Index",
    "",
    "## Admin visual approval matrix",
    "",
    "| Artifact | Viewport | Theme | Locale | Text/background | Action/background | Action label/action | Focus/background | Focus visible | Overflow | Min target | Failures |",
    "|---|---:|---|---|---:|---:|---:|---:|---|---:|---:|---|",
    rows,
    "",
    "The Site matrix is added by the Site E2E run. Ratios use computed CSS colors; text/action labels require 4.5:1, action and focus UI pairs require 3:1.",
    "",
  ].join("\n");
  await writeFile(resolve(reviewRoot, "INDEX.md"), index, "utf8");
}

function renderRow(audit: VisualAudit): string {
  const failures =
    audit.failures.length === 0 ? "—" : audit.failures.join("; ");
  return `| [${audit.artifact}](${audit.artifact}) | ${audit.viewport} | ${audit.theme} | ${audit.locale}/${audit.direction} | ${audit.textContrast}:1 | ${audit.actionContrast}:1 | ${audit.actionTextContrast}:1 | ${audit.focusContrast}:1 | ${audit.focusVisible ? "yes" : "no"} | ${audit.horizontalOverflowPx}px | ${audit.minTouchTarget}px | ${failures} |`;
}

function contrastRatio(foreground: string, background: string): number {
  const left = luminance(parseColor(foreground).channels);
  const right = luminance(parseColor(background).channels);
  return (Math.max(left, right) + 0.05) / (Math.min(left, right) + 0.05);
}

function compositedContrastRatio(
  foreground: string,
  background: string,
): number {
  const foregroundColor = parseColor(foreground);
  const backgroundColor = parseColor(background);
  const composite = foregroundColor.channels.map(
    (channel, index) =>
      channel * foregroundColor.alpha +
      backgroundColor.channels[index]! * (1 - foregroundColor.alpha),
  ) as [number, number, number];
  const left = luminance(composite);
  const right = luminance(backgroundColor.channels);
  return (Math.max(left, right) + 0.05) / (Math.min(left, right) + 0.05);
}

function parseColor(value: string): {
  channels: [number, number, number];
  alpha: number;
} {
  const hex = value.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i)?.[1];
  if (hex) {
    const digits =
      hex.length === 3 ? [...hex].map((digit) => digit + digit).join("") : hex;
    return {
      channels: [0, 2, 4].map((index) =>
        Number.parseInt(digits.slice(index, index + 2), 16),
      ) as [number, number, number],
      alpha: 1,
    };
  }
  if (value === "transparent") return { channels: [0, 0, 0], alpha: 0 };
  const functionBody = value.match(/rgba?\(([^)]+)\)/i)?.[1];
  if (!functionBody) throw new Error(`Unsupported color: ${value}`);
  const parts = functionBody
    .replace("/", " ")
    .split(/[\s,]+/)
    .filter(Boolean);
  if (parts.length < 3) throw new Error(`Unsupported color: ${value}`);
  const channels = parts
    .slice(0, 3)
    .map((part) =>
      part.endsWith("%")
        ? Number.parseFloat(part) * 2.55
        : Number.parseFloat(part),
    ) as [number, number, number];
  const alphaPart = parts[3];
  const alpha =
    alphaPart === undefined
      ? 1
      : alphaPart.endsWith("%")
        ? Number.parseFloat(alphaPart) / 100
        : Number.parseFloat(alphaPart);
  return { channels, alpha };
}

function luminance([red, green, blue]: [number, number, number]): number {
  const channels = [red, green, blue].map((channel) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0]! + 0.7152 * channels[1]! + 0.0722 * channels[2]!;
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}
