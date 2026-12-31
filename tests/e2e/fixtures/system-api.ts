import type { Page, Route } from "@playwright/test";

/** Read-only API for the system screens: languages, translations, settings, modules, jobs and the audit log. */
const at = (day: number, hour = 9, minute = 0) =>
  `2026-11-${String(day).padStart(2, "0")}T${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}:00Z`;

const locales = [
  { id: "l-en", code: "en", name: "English", direction: "ltr", enabled: true, selectable: true, default: true, version: 4 },
  { id: "l-th", code: "th", name: "ไทย", direction: "ltr", enabled: true, selectable: true, default: false, version: 6 },
  { id: "l-en-gb", code: "en-GB", name: "English (UK)", direction: "ltr", enabled: false, selectable: false, default: false, version: 1 },
];

const common: Record<string, Record<string, string>> = {
  en: {
    "actions.cancel": "Cancel", "actions.continue": "Continue", "actions.save": "Save", "actions.search": "Search",
    "footer.copyright": "© Baan Coffee. All rights reserved.", "footer.contact": "Contact us",
    "header.menu": "Menu", "header.skip": "Skip to content", "status.loading": "Loading…", "status.not_found": "We couldn't find that page.",
  },
  th: {
    "actions.cancel": "ยกเลิก", "actions.continue": "ดำเนินการต่อ", "actions.save": "บันทึก", "actions.search": "ค้นหา",
    "footer.copyright": "© บ้านกาแฟ สงวนลิขสิทธิ์", "footer.contact": "ติดต่อเรา",
    "header.menu": "เมนู", "header.skip": "ข้ามไปยังเนื้อหา", "status.loading": "กำลังโหลด…", "status.not_found": "ไม่พบหน้าที่คุณต้องการ",
  },
};

const settings = [
  { key: "site.name", value: "Baan Coffee", version: 3 },
  { key: "site.tagline", value: "Small-batch coffee from Chiang Mai", version: 2 },
  { key: "contact.support_url", value: "https://baan.example/help", version: 1 },
  { key: "media.max_upload_mb", value: "25", version: 4 },
  { key: "publishing.review_required", value: "true", version: 2 },
];

const modules = ["accounts", "analytics", "audit", "authorization", "discoverability", "identity", "import_export", "localization", "media", "navigation", "notifications", "operations", "publishing", "search", "settings", "webhooks"]
  .map((id) => ({ id, enabled: true, reconcile_revision: id === "localization" ? 3 : 1 }));

const jobs = [
  { id: "j-5", name: "media.thumbnails", state: "failed", attempts: 3, last_error: "image decoder: unsupported format (HEIC)", day: 9, hour: 8 },
  { id: "j-4", name: "search.reindex", state: "running", attempts: 1, last_error: null, day: 9, hour: 7 },
  { id: "j-3", name: "sitemap.rebuild", state: "queued", attempts: 0, last_error: null, day: 9, hour: 7 },
  { id: "j-2", name: "notifications.digest", state: "done", attempts: 1, last_error: null, day: 8, hour: 18 },
  { id: "j-1", name: "media.cleanup", state: "done", attempts: 1, last_error: null, day: 8, hour: 2 },
].map(({ day, hour, ...job }) => ({ ...job, payload: {}, created_at: at(day, hour), updated_at: at(day, hour, 12) }));

const actor = "7d3e9a10-5b2c-4f8e-9c61-0a4b8e2d1f37";
const audit = [
  { action: "identity.session.created", data: { method: "password", result: "success" }, hour: 9, minute: 41 },
  { action: "publishing.content.published", data: { content_id: "c-pricing", revision: 7 }, hour: 9, minute: 20 },
  { action: "localization.locale.status.updated", data: { locale: "th", version: 6 }, hour: 8, minute: 55 },
  { action: "authorization.role.updated", data: { role: "Editors", permissions_added: 2 }, hour: 8, minute: 30 },
  { action: "settings.setting.updated", data: { key: "media.max_upload_mb", version: 4 }, hour: 8, minute: 2 },
  { action: "operations.job.failed", data: { job: "media.thumbnails", attempts: 3 }, hour: 8, minute: 0, system: true },
  { action: "identity.user.disabled", data: { user_id: "user-somchai", email: "somchai.w@baan.example" }, hour: 7, minute: 15 },
].map((item, index) => ({
  id: `event-${index + 1}`, scope: "system", actor_type: item.system ? "system" : "user", actor_id: item.system ? null : actor,
  action: item.action, operation_id: `op-${index + 1}`, request_id: `req-${index + 1}`, data: item.data,
  occurred_at: at(9, item.hour, item.minute), recorded_at: at(9, item.hour, item.minute),
}));

const systemPermissions = [
  "analytics.reports.read.system", "import_export.bundles.export.system", "import_export.bundles.import.system",
  "publishing.pages.read.own", "search.index.read.system", "search.index.manage.system",
  "webhooks.endpoints.read.system", "webhooks.endpoints.manage.system",
  "operations.foundation.read.system", "operations.jobs.read.system", "operations.jobs.manage.system",
  "localization.locales.manage.system", "localization.translations.update.system",
  "settings.global.read.system", "settings.global.update.system", "audit.events.read.system",
];

const viewsPerDay = Array.from({ length: 90 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 9, 4 + index)).toISOString().slice(0, 10), views: Math.round(420 + 260 * Math.sin(index / 1.1) + index * 6),
}));

function analyticsReport(days: number) {
  const shown = viewsPerDay.slice(-days);
  return {
    from: shown[0]?.date, to: shown.at(-1)?.date, total: shown.reduce((sum, day) => sum + day.views, 0), days: shown,
    pages: [
      { locale: "th", path: "/", views: 6120 }, { locale: "th", path: "/บริการ/รับสร้างบ้านและต่อเติมอาคารพาณิชย์ในเชียงใหม่", views: 2410 },
      { locale: "en", path: "/", views: 980 }, { locale: "th", path: "*", views: 12 },
    ],
  };
}

const webhooks = [
  { id: "w1", url: "https://hooks.baan.example/content", description: "Newsletter", event_types: ["content.published", "content.unpublished"], enabled: true, consecutive_failures: 0, version: 2, created_at: at(3), updated_at: at(4) },
  { id: "w2", url: "https://old.baan.example/in", description: "", event_types: ["media.finalized"], enabled: false, consecutive_failures: 5, auto_disabled_at: at(9), version: 6, created_at: at(1), updated_at: at(9) },
];

const deliveries = [
  { id: "d2", event_id: "e2", event_type: "content.published", state: "pending", attempts: 2, last_attempt_at: at(12, 9, 2), next_attempt_at: at(12, 9, 4), status_code: 503, latency_ms: 84, failure: "http_status", response_body: "upstream unavailable", created_at: at(12) },
  { id: "d1", event_id: "e1", event_type: "webhook.test", state: "succeeded", attempts: 1, last_attempt_at: at(11), status_code: 200, latency_ms: 41, response_body: "ok", created_at: at(11) },
];

const found = [
  { content_id: "c1", translation_id: "t1", kind: "page", status: "published", path: "/house", title: "รับสร้างบ้านเชียงใหม่", summary: "ทีมช่างมืออาชีพ ออกแบบและก่อสร้างครบวงจร พร้อมดูแลหลังส่งมอบ ประเมินราคาฟรีทุกพื้นที่ในภาคเหนือ ติดต่อได้ทุกวัน", updated_at: at(12) },
  { content_id: "c2", translation_id: "t2", kind: "post", status: "draft", path: "/garden", title: "จัดสวนหลังบ้าน", summary: "", updated_at: at(11) },
];

export async function installSystemAPI(target: Page): Promise<void> {
  await target.route("**/api/v1/**", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const path = url.pathname.replace(/^\/api\/v1/, "");
    if (request.method() !== "GET") return json(route, { message: "Mutation not stubbed" }, 405);

    const answers: Record<string, unknown> = {
      "/auth/session": { state: "authenticated", session_id: "session-e2e", principal: { id: actor, email: "ploy@baan.example" } },
      "/operations/modules": { items: modules },
      "/authorization/effective-permissions": { account_id: "acc-1", permissions: systemPermissions },
      "/locales": { items: locales },
      "/settings": { items: settings },
      "/operations/jobs": { items: jobs },
      "/auth/csrf": { csrf_token: "csrf-e2e" },
      "/import-export/exports": { items: [
        { id: "x1", status: "done", overwrite: false, checksum: "a".repeat(64), failure: "", totals: {}, created_at: at(12), updated_at: at(12), expires_at: at(13) },
      ] },
      "/analytics/report": analyticsReport(Number(url.searchParams.get("days"))),
      "/search/content": { items: found, has_more: true },
      "/search/index": { translations: 42, indexed: 40, last_indexed_at: at(12) },
      "/webhooks": { items: webhooks, event_types: ["account.created", "content.deleted", "content.published", "content.unpublished", "media.finalized"] },
      "/webhooks/w1/deliveries": { items: deliveries },
      "/audit/events": { items: audit, next_cursor: "cursor-2" },
    };
    if (path === "/localization/catalog") {
      const locale = url.searchParams.get("locale") ?? "en";
      return json(route, { locale, category: url.searchParams.get("category") ?? "common", version: 12, entries: common[locale] ?? {} });
    }
    if (path in answers) return json(route, answers[path]);
    return json(route, { message: `No fixture for ${path}` }, 404);
  });
}

async function json(route: Route, body: unknown, status = 200): Promise<void> {
  await route.fulfill({ status, contentType: "application/json", body: JSON.stringify(body) });
}
