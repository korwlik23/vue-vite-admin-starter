import type { Page, Route } from "@playwright/test";

/** Read-only API for the content screens: two languages, a few pages and posts, media, menus, SEO and redirects. */
const at = (day: number, hour = 9) => `2026-08-${String(day).padStart(2, "0")}T${String(hour).padStart(2, "0")}:00:00Z`;
const account = "account-demo";

const locales = [
  { id: "locale-en", code: "en", name: "English", direction: "ltr", default: true, enabled: true, selectable: true, version: 1 },
  { id: "locale-th", code: "th", name: "ไทย", direction: "ltr", default: false, enabled: true, selectable: true, version: 1 },
];

const contentRows: Record<string, { kind: "page" | "post"; key: string; path: string; status: string; title: string; day: number }[]> = {
  en: [
    { kind: "page", key: "home", path: "/", status: "published", title: "Home", day: 9 },
    { kind: "page", key: "about", path: "/about", status: "published", title: "About us", day: 8 },
    { kind: "page", key: "pricing", path: "/pricing", status: "review", title: "Pricing", day: 8 },
    { kind: "post", key: "release-1-4", path: "/blog/release-1-4", status: "scheduled", title: "What's new in 1.4", day: 7 },
    { kind: "post", key: "hiring", path: "/blog/we-are-hiring", status: "draft", title: "We are hiring", day: 6 },
    { kind: "page", key: "legacy-faq", path: "/faq-old", status: "archived", title: "Old FAQ", day: 2 },
  ],
  th: [
    { kind: "page", key: "home", path: "/", status: "published", title: "หน้าแรก", day: 9 },
    { kind: "page", key: "about", path: "/about", status: "review", title: "เกี่ยวกับเรา", day: 8 },
    { kind: "post", key: "release-1-4", path: "/blog/release-1-4", status: "draft", title: "มีอะไรใหม่ในเวอร์ชัน 1.4", day: 7 },
  ],
};

function listItem(locale: string, row: (typeof contentRows)["en"][number], index: number) {
  return {
    content_id: `content-${row.key}`,
    translation_id: `translation-${row.key}-${locale}`,
    account_id: account,
    locale_id: `locale-${locale}`,
    kind: row.kind,
    content_key: row.key,
    content_status: row.status,
    content_version: 3 + index,
    translation_status: row.status,
    translation_version: 2 + index,
    slug: row.path.split("/").pop() || "home",
    path: row.path,
    title: row.title,
    updated_at: at(row.day, 10 - index),
  };
}

function detail(locale: string, key: string) {
  const index = contentRows[locale]?.findIndex((row) => row.key === key) ?? -1;
  const row = contentRows[locale]?.[index];
  if (!row) return undefined;
  return {
    ...listItem(locale, row, index),
    excerpt: locale === "th" ? "ทีมเล็ก ๆ ที่ทำเครื่องมือให้ธุรกิจท้องถิ่น" : "A small team building tools for local businesses.",
    blocks: [
      { type: "text", data: { text: locale === "th" ? "เราเริ่มจากร้านกาแฟสามร้านในเชียงใหม่" : "We started with three coffee shops in Chiang Mai." } },
      { type: "callout", data: { title: "Open since 2019", tone: "info" } },
    ],
    seo: { title: row.title, description: "", canonical_url: "", robots: "index,follow" },
    geo: { region: "TH-50", locality: "Chiang Mai" },
    aeo: { question: "", answer: "" },
  };
}

const revisions = [
  { summary: "Tighten the intro paragraph", day: 9, version: 4 },
  { summary: "Add opening hours callout", day: 7, version: 3 },
  { summary: "", day: 5, version: 2 },
  { summary: "First draft", day: 3, version: 1 },
].map((item, index) => ({
  id: `revision-${index + 1}`,
  content_id: "content-about",
  translation_id: "translation-about-en",
  author_id: "user-e2e",
  snapshot_hash: `${index + 1}`.repeat(64),
  change_summary: item.summary,
  source_version: item.version,
  created_at: at(item.day, 14),
}));

const schedules = [
  { id: "schedule-1", translation_id: "translation-release-1-4-en", publish_at: at(20, 2), unpublish_at: undefined, state: "pending", phase: "publish" },
  { id: "schedule-2", translation_id: "translation-home-en", publish_at: at(1, 2), unpublish_at: at(4, 2), state: "succeeded", phase: "unpublish" },
].map((item) => ({ ...item, account_id: account, attempts: 0, expected_version: 2, idempotency_key: `key-${item.id}` }));

const assets = [
  { name: "storefront-hero.jpg", mime: "image/jpeg", size: 482_113, width: 2400, height: 1350, day: 9 },
  { name: "team-photo.webp", mime: "image/webp", size: 236_904, width: 1600, height: 1067, day: 8 },
  { name: "price-list-2026.pdf", mime: "application/pdf", size: 1_204_771, day: 6 },
  { name: "logo-mark.png", mime: "image/png", size: 18_340, width: 512, height: 512, day: 2 },
].map((item, index) => ({
  id: `asset-${index + 1}`,
  account_id: account,
  original_name: item.name,
  mime_type: item.mime,
  byte_size: item.size,
  sha256: "c".repeat(64),
  version: 1,
  created_at: at(item.day),
  updated_at: at(item.day),
  ...(item.width ? { width: item.width, height: item.height } : {}),
}));

const menuItem = (id: string, label: string, target: string, position: number, children?: unknown[]) => ({
  id, label, target, target_kind: "internal_path", position, enabled: true, version: 1, ...(children ? { children } : {}),
});

const menus = [
  {
    id: "menu-header-en", key: "header", name: "Header", locale_id: "locale-en", enabled: true,
    items: [
      menuItem("item-1", "Home", "/", 0),
      menuItem("item-2", "Services", "/services", 1, [menuItem("item-3", "Catering", "/services/catering", 0), menuItem("item-4", "Workshops", "/services/workshops", 1)]),
      menuItem("item-5", "About", "/about", 2),
    ],
  },
  { id: "menu-footer-en", key: "footer", name: "Footer", locale_id: "locale-en", enabled: true, items: [menuItem("item-6", "Privacy", "/privacy", 0), menuItem("item-7", "Contact", "/contact", 1)] },
  { id: "menu-header-th", key: "header", name: "เมนูหลัก", locale_id: "locale-th", enabled: true, items: [menuItem("item-8", "หน้าแรก", "/", 0), menuItem("item-9", "เกี่ยวกับเรา", "/about", 1)] },
  { id: "menu-docs-en", key: "docs", name: "Docs sidebar", locale_id: "locale-en", enabled: false, items: [] },
].map((menu) => ({ ...menu, account_id: account, version: 3, created_at: at(1), updated_at: at(8) }));

const seo = { id: "seo-en", account_id: account, locale_id: "locale-en", title: "Baan Coffee — roasters in Chiang Mai", description: "Single-origin Thai coffee, roasted every Tuesday and delivered across Chiang Mai.", canonical_base: "https://baan.example", robots: "index,follow", version: 2, created_at: at(1), updated_at: at(8) };

const audits = [
  {
    id: "audit-1", content_id: "content-pricing", translation_id: "translation-pricing-en", locale_id: "locale-en", status: "warning", content_version: 5, translation_version: 4,
    checks: [
      { rule_key: "seo.description", status: "warning", severity: "warning", message: "Description is empty; search engines will pick their own snippet.", observed_value: "(empty)" },
      { rule_key: "seo.title.length", status: "pass", severity: "info", message: "Title length is within 30–60 characters.", observed_value: "Pricing" },
    ],
  },
  { id: "audit-2", content_id: "content-about", translation_id: "translation-about-en", locale_id: "locale-en", status: "pass", content_version: 4, translation_version: 3, checks: [] },
].map((audit) => ({ ...audit, account_id: account, created_at: at(8, 16), updated_at: at(8, 16) }));

const redirects = [
  { id: "redirect-1", source: "/old-menu", destination: "/menu", code: 301, enabled: true, locale: "locale-en" },
  { id: "redirect-2", source: "/promo-songkran", destination: "/blog/songkran-2026", code: 302, enabled: false, locale: "locale-th" },
  { id: "redirect-3", source: "/faq-old", destination: "/help", code: 308, enabled: true, locale: "locale-en" },
].map((item) => ({ id: item.id, account_id: account, locale_id: item.locale, source_path: item.source, destination_path: item.destination, status_code: item.code, enabled: item.enabled, version: 1, created_at: at(4), updated_at: at(4) }));

const contentPermissions = [
  "operations.foundation.read.system",
  "publishing.pages.read.own", "publishing.pages.write.own", "publishing.pages.review.any", "publishing.pages.publish.any", "publishing.revisions.read.own",
  "media.assets.read.own", "navigation.menus.read.own", "navigation.menus.write.own",
  "discoverability.seo.read.own", "discoverability.redirects.read.own", "localization.locales.read.own",
];

export async function installContentAPI(page: Page): Promise<void> {
  await page.route("**/api/v1/**", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const path = url.pathname.replace(/^\/api\/v1/, "");
    const locale = url.searchParams.get("locale") ?? "en";
    if (request.method() !== "GET") return json(route, { message: "Mutation not stubbed" }, 405);

    const rows = (contentRows[locale] ?? []).map((row, index) => listItem(locale, row, index));
    const answers: Record<string, unknown> = {
      "/auth/session": { state: "authenticated", session_id: "session-e2e", principal: { id: "user-e2e", email: "admin@example.test" } },
      "/operations/modules": { items: ["operations", "publishing", "media", "navigation", "discoverability", "localization"].map((id) => ({ id, enabled: true, reconcile_revision: 1 })) },
      "/authorization/effective-permissions": { account_id: account, permissions: contentPermissions },
      "/locales": { items: locales },
      "/publishing/pages": { items: rows.filter((row) => row.kind === "page") },
      "/publishing/posts": { items: rows.filter((row) => row.kind === "post") },
      "/publishing/schedules": { items: schedules },
      "/media/assets": { items: assets },
      "/navigation/menus": { items: menus },
      "/discoverability/seo": seo,
      "/discoverability/audits": { items: audits },
      "/discoverability/redirects": { items: redirects },
    };
    if (path in answers) return json(route, answers[path]);

    const content = /^\/publishing\/(pages|posts)\/([^/]+)$/.exec(path);
    if (content) {
      const found = detail(locale, decodeURIComponent(content[2] ?? "").replace(/^content-/, ""));
      const kindMatches = found && (found.kind === "page") === (content[1] === "pages");
      return kindMatches ? json(route, found) : json(route, { title: "Not found" }, 404);
    }
    if (/^\/publishing\/content\/[^/]+\/revisions$/.test(path)) return json(route, { items: revisions });
    const menu = /^\/navigation\/menus\/([^/]+)$/.exec(path);
    if (menu) {
      const found = menus.find((item) => item.id === decodeURIComponent(menu[1] ?? ""));
      return found ? json(route, found) : json(route, { title: "Not found" }, 404);
    }
    return json(route, { message: `No fixture for ${path}` }, 404);
  });
}

async function json(route: Route, body: unknown, status = 200): Promise<void> {
  await route.fulfill({ status, contentType: "application/json", body: JSON.stringify(body) });
}
