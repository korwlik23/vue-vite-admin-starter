import { flushPromises, mount } from "@vue/test-utils";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createMemoryHistory, createRouter } from "vue-router";

import { createProviderSignIn, type ProviderSignIn } from "@/modules/oidc/api/sign-in.client";
import ProviderButtons from "@/modules/oidc/components/ProviderButtons.vue";
import ProviderCallbackView from "@/modules/oidc/views/ProviderCallbackView.vue";
import type { APIClient } from "@/shared/api/client";
import { APIError } from "@/shared/api/errors";

const google = { id: "google", name: "Google" };
const signIn = (overrides: Partial<ProviderSignIn> = {}): ProviderSignIn => ({
  providers: vi.fn(async () => [google]),
  start: vi.fn(async () => "https://accounts.example/authorize"),
  complete: vi.fn(async () => ({ status: "authenticated" as const, csrf_token: "new" })),
  ...overrides,
});

async function callback(service: ProviderSignIn, query: string) {
  const stub = { template: "<p />" };
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: "/login/oidc/:provider", component: ProviderCallbackView, props: { signIn: service } },
      { path: "/:path(.*)*", component: stub },
    ],
  });
  await router.push(`/login/oidc/google${query}`);
  const wrapper = mount({ template: "<RouterView />" }, { global: { plugins: [router] } });
  await flushPromises();
  return { router, wrapper };
}

describe("signing in through a provider", () => {
  beforeEach(() => sessionStorage.clear());

  it("shows a button per provider, and nothing without the module", async () => {
    const open = vi.fn();
    const service = signIn();
    const wrapper = mount(ProviderButtons, { props: { signIn: service, returnTo: "/media", open } });
    await flushPromises();
    expect(wrapper.text()).toContain("Continue with Google");
    await wrapper.get("button").trigger("click");
    await flushPromises();
    expect(service.start).toHaveBeenCalledWith("google");
    expect(open).toHaveBeenCalledWith("https://accounts.example/authorize");
    window.dispatchEvent(new Event("pageshow"));
    await flushPromises();
    expect(wrapper.get("button").attributes("disabled")).toBeUndefined();

    const off = createProviderSignIn({ request: async () => new Response(null, { status: 404 }) } as unknown as APIClient);
    const none = mount(ProviderButtons, { props: { signIn: off } });
    await flushPromises();
    expect(none.find("button").exists()).toBe(false);
  });

  it("never opens an address that is not a web page", async () => {
    const service = createProviderSignIn({ request: async () => Response.json({ authorization_url: "javascript:alert(1)" }) } as unknown as APIClient);
    await expect(service.start("google")).rejects.toThrow("Invalid provider address");
  });

  it("finishes the sign-in, forgets the code and returns to the page asked for", async () => {
    sessionStorage.setItem("admin.sign-in.return-to", "/media");
    const service = signIn();
    const { router } = await callback(service, "?code=c&state=s");
    expect(service.complete).toHaveBeenCalledWith("google", { code: "c", state: "s" });
    expect(router.currentRoute.value.fullPath).toBe("/media");
    expect(sessionStorage.length).toBe(0);
  });

  it("does not follow a stored address outside the app", async () => {
    sessionStorage.setItem("admin.sign-in.return-to", "//evil.example");
    const { router } = await callback(signIn(), "?code=c&state=s");
    expect(router.currentRoute.value.fullPath).toBe("/");
  });

  it("asks for the second step when the account has MFA", async () => {
    const complete = vi.fn(async () => ({ status: "mfa_pending" as const, challenge_id: "x", csrf_token: "new" }));
    const { router } = await callback(signIn({ complete }), "?code=c&state=s");
    expect(router.currentRoute.value.fullPath).toBe("/mfa");
  });

  it.each([
    ["?error=access_denied&state=s", undefined, "You cancelled"],
    ["?code=c", undefined, "no longer valid"],
    ["?code=c&state=s", "oidc_no_account", "No account here"],
    ["?code=c&state=s", "oidc_provider_unavailable", "did not answer"],
    ["?code=c&state=s", "oidc_login_invalid", "no longer valid"],
  ])("explains why %s failed (%s)", async (query, code, message) => {
    const complete = vi.fn(async () => { throw new APIError({ code: code ?? "", message: "x", status: 403 }); });
    const { router, wrapper } = await callback(signIn({ complete }), query);
    expect(wrapper.get("[role=alert]").text()).toContain(message);
    expect(router.currentRoute.value.fullPath).toBe("/login/oidc/google");
    expect(complete).toHaveBeenCalledTimes(code ? 1 : 0);
  });
});
