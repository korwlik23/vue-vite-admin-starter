import { flushPromises, mount } from "@vue/test-utils";
import { afterEach, describe, expect, it, vi } from "vitest";

import WebhooksView from "@/modules/webhooks/views/WebhooksView.vue";
import type { APIClient } from "@/shared/api/client";
import { answerConfirm } from "../fixtures/confirm";

const hook = {
  id: "w1", url: "https://hooks.example.com/in", description: "Shop", event_types: ["content.published"], enabled: true,
  consecutive_failures: 0, version: 3, created_at: "2026-12-30T00:00:00Z", updated_at: "2026-12-30T00:00:00Z",
};
const delivery = {
  id: "d1", event_id: "e1", event_type: "content.published", state: "pending", attempts: 2,
  next_attempt_at: "2026-12-31T00:02:00Z", last_attempt_at: "2026-12-31T00:00:00Z", status_code: 503, latency_ms: 41,
  failure: "http_status", response_body: "<b>down</b>", created_at: "2026-12-31T00:00:00Z",
};
const manager = ["webhooks.endpoints.read.system", "webhooks.endpoints.manage.system"];
const secret = "shown-once";

type Write = (path: string, init: RequestInit) => Response;

async function mountView(permissions: string[], write?: Write, items: object[] = [hook]) {
  const request = vi.fn<(path: string, init?: RequestInit) => Promise<Response>>(async (path, init) => {
    if (init?.method && write) return write(path, init);
    if (path === "/webhooks") return Response.json({ items, event_types: ["account.created", "content.published"] });
    if (path === "/authorization/effective-permissions") return Response.json({ account_id: "a1", permissions });
    if (path === "/webhooks/w1/deliveries") return Response.json({ items: [delivery] });
    return Response.json({ message: `unexpected ${path}` }, { status: 500 });
  });
  const wrapper = mount(WebhooksView, { props: { client: { request } as unknown as APIClient } });
  await flushPromises();
  const writes = () => request.mock.calls
    .filter(([, init]) => init?.method)
    .map(([path, init]) => ({ path, method: init?.method, body: init?.body ? (JSON.parse(String(init.body)) as unknown) : undefined }));
  return { wrapper, writes };
}

afterEach(() => vi.restoreAllMocks());

describe("webhooks", () => {
  it("is read-only without the manage permission", async () => {
    const { wrapper } = await mountView(["webhooks.endpoints.read.system"]);
    expect(wrapper.text()).toContain("https://hooks.example.com/in");
    expect(wrapper.find("form").exists()).toBe(false);
    expect(wrapper.findAll("button").map((button) => button.text())).toEqual(["Show deliveries"]);
  });

  it("creates a webhook and shows its secret until dismissed", async () => {
    const { wrapper, writes } = await mountView(manager, () => Response.json({ webhook: hook, secret }, { status: 201 }), []);
    const form = wrapper.get('form[aria-label="Add a webhook"]');
    const submit = form.get('button[type="submit"]');
    await wrapper.get("#webhook-new-url").setValue("https://hooks.example.com/in");
    expect(submit.attributes("disabled")).toBeDefined();
    await form.get('input[name="content.published"]').setValue(true);
    await wrapper.get("#webhook-new-url").setValue("not a url");
    expect(submit.attributes("disabled")).toBeDefined();
    await wrapper.get("#webhook-new-url").setValue("https://hooks.example.com/in");
    await form.trigger("submit");
    await flushPromises();
    expect(writes()).toEqual([{
      path: "/webhooks", method: "POST",
      body: { url: "https://hooks.example.com/in", description: "", event_types: ["content.published"], enabled: true },
    }]);
    expect(wrapper.get('[data-testid="webhook-secret"]').text()).toBe(secret);
    await wrapper.get('[data-testid="webhook-secret-dismiss"]').trigger("click");
    expect(wrapper.html()).not.toContain(secret);
  });

  it("saves against the version it read", async () => {
    const { wrapper, writes } = await mountView(manager, () => Response.json({ ...hook, enabled: false, version: 4 }));
    await wrapper.get('button[aria-label="Edit https://hooks.example.com/in"]').trigger("click");
    await wrapper.get("#webhook-w1-enabled").setValue(false);
    await wrapper.get('form[aria-label="Edit https://hooks.example.com/in"]').trigger("submit");
    await flushPromises();
    expect(writes()).toEqual([{
      path: "/webhooks/w1", method: "PUT",
      body: { url: hook.url, description: "Shop", event_types: ["content.published"], enabled: false, expected_version: 3 },
    }]);
    expect(wrapper.text()).toContain("Off");
  });

  it("explains a webhook that was turned off after failures", async () => {
    const { wrapper } = await mountView(manager, undefined, [{ ...hook, enabled: false, consecutive_failures: 5, auto_disabled_at: "2026-12-31T00:00:00Z" }]);
    expect(wrapper.text()).toContain("Turned off after repeated failures");
    expect(wrapper.find('button[aria-label="Send a test to https://hooks.example.com/in"]').exists()).toBe(false);
  });

  it("asks before replacing the secret or deleting", async () => {
    const { wrapper, writes } = await mountView(manager, (path) =>
      path.endsWith("/secret") ? Response.json({ webhook: { ...hook, version: 4 }, secret }) : new Response(null, { status: 204 }));
    const rotate = wrapper.get('button[aria-label="Replace the secret of https://hooks.example.com/in"]');
    const remove = wrapper.get('button[aria-label="Delete https://hooks.example.com/in"]');
    await rotate.trigger("click");
    await answerConfirm(false);
    await remove.trigger("click");
    await answerConfirm(false);
    expect(writes()).toEqual([]);
    await rotate.trigger("click");
    await answerConfirm(true);
    await flushPromises();
    expect(wrapper.get('[data-testid="webhook-secret"]').text()).toBe(secret);
    await remove.trigger("click");
    await answerConfirm(true);
    await flushPromises();
    expect(writes().map(({ path, method }) => `${method} ${path}`)).toEqual(["POST /webhooks/w1/secret", "DELETE /webhooks/w1"]);
    expect(wrapper.text()).toContain("No webhooks yet");
    expect(wrapper.html()).not.toContain(secret);
  });

  it("shows the delivery log as plain text and refreshes it after a test", async () => {
    const { wrapper, writes } = await mountView(manager, () => Response.json({ ...delivery, state: "pending" }, { status: 202 }));
    await wrapper.get('button[aria-label="Show deliveries of https://hooks.example.com/in"]').trigger("click");
    await flushPromises();
    const log = wrapper.get('[aria-label="Deliveries of https://hooks.example.com/in"]');
    expect(log.text()).toContain("Will retry");
    expect(log.text()).toContain("The receiver answered 503");
    expect(log.text()).toContain("<b>down</b>");
    await wrapper.get('button[aria-label="Send a test to https://hooks.example.com/in"]').trigger("click");
    await flushPromises();
    expect(writes()).toEqual([{ path: "/webhooks/w1/test", method: "POST", body: undefined }]);
    expect(wrapper.text()).toContain("Test queued");
  });
});
