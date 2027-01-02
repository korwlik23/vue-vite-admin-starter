import { flushPromises, mount } from "@vue/test-utils";
import { afterEach, describe, expect, it, vi } from "vitest";

import { grantableScopes } from "@/modules/api-keys/api/api-keys.client";
import ApiKeysView from "@/modules/api-keys/views/ApiKeysView.vue";
import type { APIClient } from "@/shared/api/client";
import { answerConfirm } from "../fixtures/confirm";

type Handler = (path: string, init?: RequestInit) => Response | undefined;

function clientWith(handler: Handler) {
  const request = vi.fn<(path: string, init?: RequestInit) => Promise<Response>>(async (path, init) =>
    handler(path, init) ?? Response.json({ message: `unexpected ${path}` }, { status: 500 }));
  return { client: { request } as unknown as APIClient, request };
}

const existing = {
  id: "k1", name: "CI deploy", prefix: "abcdefgh", scopes: ["settings.global.read.system"],
  created_at: "2026-12-01T00:00:00Z", expires_at: null, revoked_at: null, last_used_at: null,
};
const permissions = {
  account_id: "a1",
  permissions: ["settings.global.read.system", "identity.users.manage.system", "api_keys.keys.manage.own", "authorization.roles.read.system"],
};

afterEach(() => vi.restoreAllMocks());

describe("API keys", () => {
  it("offers only scopes a key may carry", () => {
    expect(grantableScopes(permissions.permissions)).toEqual(["settings.global.read.system"]);
  });

  it("creates a key with the chosen scope and shows the token once", async () => {
    const { client, request } = clientWith((path, init) => {
      if (path === "/api-keys" && !init?.method) return Response.json({ items: [existing] });
      if (path === "/authorization/effective-permissions") return Response.json(permissions);
      if (path === "/api-keys" && init?.method === "POST") {
        return Response.json({ key: { ...existing, id: "k2", name: "Reports", prefix: "zyxwvuts" }, token: "ak_zyxwvuts_secret" }, { status: 201 });
      }
      return undefined;
    });
    const wrapper = mount(ApiKeysView, { props: { client } });
    await flushPromises();

    expect(wrapper.text()).not.toContain("identity.users.manage.system");
    await wrapper.get("#api-key-name").setValue("Reports");
    await wrapper.get('input[type="checkbox"]').setValue(true);
    await wrapper.get('form[aria-label="Create a key"]').trigger("submit");
    await flushPromises();

    const write = request.mock.calls.find(([path, init]) => path === "/api-keys" && init?.method === "POST");
    const body = JSON.parse(String(write?.[1]?.body)) as { name: string; scopes: string[]; expires_at: string };
    expect(body.name).toBe("Reports");
    expect(body.scopes).toEqual(["settings.global.read.system"]);
    expect(new Date(body.expires_at).getTime()).toBeGreaterThan(Date.now());
    expect(wrapper.get('[data-testid="api-key-token"]').text()).toBe("ak_zyxwvuts_secret");

    await wrapper.findAll("button").find((button) => button.text() === "I have stored it")?.trigger("click");
    expect(wrapper.find('[data-testid="api-key-token"]').exists()).toBe(false);
  });

  it("revokes after confirmation and marks the key revoked", async () => {
    const { client } = clientWith((path, init) => {
      if (path === "/api-keys" && !init?.method) return Response.json({ items: [existing] });
      if (path === "/authorization/effective-permissions") return Response.json(permissions);
      if (path === "/api-keys/k1" && init?.method === "DELETE") return Response.json({ ...existing, revoked_at: "2026-12-09T00:00:00Z" });
      return undefined;
    });
    const wrapper = mount(ApiKeysView, { props: { client } });
    await flushPromises();

    await wrapper.get('button[aria-label="Revoke CI deploy"]').trigger("click");
    await answerConfirm(true);
    await flushPromises();

    expect(wrapper.text()).toContain("Revoked");
    expect(wrapper.find('button[aria-label="Revoke CI deploy"]').exists()).toBe(false);
  });
});
