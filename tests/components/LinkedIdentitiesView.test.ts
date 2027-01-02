import { flushPromises, mount } from "@vue/test-utils";
import { describe, expect, it, vi } from "vitest";

import LinkedIdentitiesView from "@/modules/oidc/views/LinkedIdentitiesView.vue";
import type { APIClient } from "@/shared/api/client";
import { answerConfirm } from "../fixtures/confirm";

const at = "2026-12-01T00:00:00Z";
const user = {
  user: { id: "u1", email: "noi@example.test", status: "active", authorization_version: 1, created_at: at, updated_at: at },
  profile: { display_name: "Noi", timezone: "UTC", preferred_locale: "th", version: 1, created_at: at, updated_at: at },
  email_verified: true, memberships: [],
};

async function open(manage: boolean) {
  const request = vi.fn(async (path: string, init?: RequestInit) => {
    if (path === "/users/u1") return Response.json(user);
    if (path === "/auth/oidc/providers") return Response.json({ items: [{ id: "google", name: "Google" }] });
    if (path === "/authorization/effective-permissions") {
      return Response.json({ account_id: "a", permissions: manage ? ["oidc.identities.read.system", "oidc.identities.manage.system"] : ["oidc.identities.read.system"] });
    }
    if (init?.method === "DELETE") return new Response(null, { status: 204 });
    if (init?.method === "POST") return Response.json({ id: "i2", provider: "google", subject: "222", created_at: at }, { status: 201 });
    return Response.json({ items: [{ id: "i1", provider: "google", subject: "111", created_at: at, last_login_at: at }] });
  });
  const wrapper = mount(LinkedIdentitiesView, {
    props: { client: { request } as unknown as APIClient, userID: "u1" },
    global: { stubs: { RouterLink: { props: ["to"], template: '<a :href="to"><slot /></a>' } } },
  });
  await flushPromises();
  return { request, wrapper };
}

describe("linked identities", () => {
  it("links and unlinks after asking", async () => {
    const { request, wrapper } = await open(true);
    await wrapper.get("#link-subject").setValue(" 222 ");
    await wrapper.get("form").trigger("submit");
    await answerConfirm(true);
    await flushPromises();
    expect(request).toHaveBeenCalledWith("/users/u1/oidc-identities", { method: "POST", body: JSON.stringify({ provider: "google", subject: "222" }) });
    expect(wrapper.findAll("li")).toHaveLength(2);
    await wrapper.get('button[aria-label="Unlink Google"]').trigger("click");
    await answerConfirm(true);
    await flushPromises();
    expect(request).toHaveBeenCalledWith("/users/u1/oidc-identities/i1", { method: "DELETE" });
    expect(wrapper.text()).not.toContain("111");
    expect(wrapper.text()).toContain("222");
  });

  it("is read-only without the manage permission", async () => {
    const { wrapper } = await open(false);
    expect(wrapper.text()).toContain("111");
    expect(wrapper.find("form").exists()).toBe(false);
    expect(wrapper.find("li button").exists()).toBe(false);
  });
});
