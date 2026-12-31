import { expect, test, type Page } from "@playwright/test";

import { installPeopleAPI } from "./fixtures/people-api";

const review = process.env.REVIEW_DIR;

/** Signed out until the callback answers, like the real API. */
async function installSignIn(page: Page, callback: { status: number; body: unknown }) {
  await installPeopleAPI(page);
  let signedIn = false;
  const requests: { path: string; body: unknown; csrf: string | undefined }[] = [];
  await page.route("**/api/v1/auth/**", async (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname.replace(/^\/api\/v1/, "");
    const answer = (body: unknown, status = 200) => route.fulfill({ status, contentType: "application/json", body: JSON.stringify(body) });
    if (path === "/auth/session" && !signedIn) return answer({}, 401);
    if (path === "/auth/csrf") return answer({ csrf_token: "anonymous" });
    if (request.method() === "GET") return route.fallback();
    requests.push({ path, body: request.postDataJSON(), csrf: request.headers()["x-csrf-token"] });
    if (path.endsWith("/start")) return answer({ authorization_url: new URL("/provider-stand-in?state=s", page.url()).href });
    signedIn = callback.status === 200;
    return answer(callback.body, callback.status);
  });
  // Stands in for the provider: sends the person straight back with a code.
  await page.route("**/provider-stand-in**", (route) => route.fulfill({ status: 302, headers: { location: "/login/oidc/google?code=c&state=s" } }));
  return requests;
}

test("signs in through a provider and returns to the page asked for", async ({ page }) => {
  const requests = await installSignIn(page, { status: 200, body: { status: "authenticated", csrf_token: "rotated" } });
  await page.goto("/users", { waitUntil: "networkidle" });
  await expect(page).toHaveURL(/\/login\?returnTo=/);
  await page.getByRole("button", { name: "Continue with Google" }).click();

  await expect(page.locator("main h1")).toContainText("Users");
  await expect(page).toHaveURL(/\/users$/);
  expect(requests).toEqual([
    { path: "/auth/oidc/google/start", body: null, csrf: "anonymous" },
    { path: "/auth/oidc/google/callback", body: { code: "c", state: "s" }, csrf: "anonymous" },
  ]);
});

test("explains that nobody here has this identity", async ({ page }) => {
  await installSignIn(page, { status: 403, body: { error: { code: "oidc_no_account", message: "No account." } } });
  await page.goto("/login", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Continue with Google" }).click();
  await expect(page.getByRole("alert")).toContainText("Ask an administrator");
  await expect(page).toHaveURL(/\/login\/oidc\/google$/);
  if (review) await page.screenshot({ path: `${review}/provider-no-account.png` });
});

for (const width of [1280, 390]) {
  test(`shows the providers at ${width}px`, async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("admin.locale", "th"));
    await page.setViewportSize({ width, height: 860 });
    await installSignIn(page, { status: 401, body: {} });
    await page.goto("/login", { waitUntil: "networkidle" });
    await expect(page.getByRole("button", { name: "เข้าสู่ระบบด้วย Google" })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    if (review) await page.screenshot({ path: `${review}/provider-login-${width}.png`, fullPage: true });
    await page.unrouteAll({ behavior: "ignoreErrors" });
    await installPeopleAPI(page);
    await page.goto("/users/user-james/providers", { waitUntil: "networkidle" });
    await expect(page.getByText("108204268033311374519")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    if (review) await page.screenshot({ path: `${review}/provider-links-${width}.png`, fullPage: true });
  });
}
