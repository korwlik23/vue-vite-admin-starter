import { flushPromises, mount } from "@vue/test-utils";
import { afterEach, describe, expect, it, vi } from "vitest";

import FeatureFlagsView from "@/modules/feature-flags/views/FeatureFlagsView.vue";
import type { APIClient } from "@/shared/api/client";
import { answerConfirm } from "../fixtures/confirm";

const beta = {
  key: "beta", description: "New checkout", enabled: true, rollout_percentage: 25,
  public: false, version: 3, updated_at: "2026-12-30T00:00:00Z",
};
const manager = ["feature_flags.flags.read.system", "feature_flags.flags.manage.system"];

type Write = (path: string, init: RequestInit) => Response;

async function mountView(permissions: string[], write?: Write, items = [beta]) {
  const request = vi.fn<(path: string, init?: RequestInit) => Promise<Response>>(async (path, init) => {
    if (init?.method && write) return write(path, init);
    if (path === "/feature-flags") return Response.json({ items });
    if (path === "/authorization/effective-permissions") return Response.json({ account_id: "a1", permissions });
    return Response.json({ message: `unexpected ${path}` }, { status: 500 });
  });
  const wrapper = mount(FeatureFlagsView, { props: { client: { request } as unknown as APIClient } });
  await flushPromises();
  const writes = () => request.mock.calls
    .filter(([, init]) => init?.method)
    .map(([path, init]) => ({ path, method: init?.method, body: init?.body ? (JSON.parse(String(init.body)) as unknown) : undefined }));
  return { wrapper, writes };
}

afterEach(() => vi.restoreAllMocks());

describe("feature flags", () => {
  it("shows flags read-only without the manage permission", async () => {
    const { wrapper } = await mountView(["feature_flags.flags.read.system"]);
    expect(wrapper.text()).toContain("beta");
    expect(wrapper.text()).toContain("On for 25%");
    expect(wrapper.find("form").exists()).toBe(false);
    expect(wrapper.find('button[aria-label="Edit beta"]').exists()).toBe(false);
  });

  it("creates a flag, refuses an invalid key, and keeps the percentage within 0–100", async () => {
    const { wrapper, writes } = await mountView(manager, (_path, init) =>
      Response.json({ ...beta, ...(JSON.parse(String(init.body)) as object), version: 1 }, { status: 201 }), []);
    expect(wrapper.text()).toContain("No feature flags yet");
    const form = wrapper.get('form[aria-label="Create a flag"]');
    const submit = form.get('button[type="submit"]');
    await wrapper.get("#flag-new-key").setValue("Bad Key");
    expect(submit.attributes("disabled")).toBeDefined();
    await wrapper.get("#flag-new-key").setValue("checkout.new-form");
    await wrapper.get("#flag-new-rollout").setValue("101");
    await wrapper.get("#flag-new-rollout").trigger("blur");
    expect(wrapper.get<HTMLInputElement>("#flag-new-rollout").element.value).toBe("100");
    await wrapper.get("#flag-new-rollout").setValue("");
    await wrapper.get("#flag-new-rollout").trigger("blur");
    expect(wrapper.get<HTMLInputElement>("#flag-new-rollout").element.value).toBe("100");
    await wrapper.get("#flag-new-rollout").setValue("10");
    await wrapper.get("#flag-new-rollout").trigger("blur");
    await wrapper.get("#flag-new-enabled").setValue(true);
    await form.trigger("submit");
    await flushPromises();

    expect(writes()).toEqual([{
      path: "/feature-flags", method: "POST",
      body: { key: "checkout.new-form", description: "", enabled: true, rollout_percentage: 10, public: false },
    }]);
    expect(wrapper.text()).toContain("On for 10%");
  });

  it("sends the version it read when saving", async () => {
    const { wrapper, writes } = await mountView(manager, () => Response.json({ ...beta, enabled: false, version: 4 }));
    await wrapper.get('button[aria-label="Edit beta"]').trigger("click");
    await wrapper.get("#flag-beta-enabled").setValue(false);
    await wrapper.get('form[aria-label="Edit beta"]').trigger("submit");
    await flushPromises();

    expect(writes()).toEqual([{
      path: "/feature-flags/beta", method: "PUT",
      body: { description: "New checkout", enabled: false, rollout_percentage: 25, public: false, expected_version: 3 },
    }]);
    expect(wrapper.find('form[aria-label="Edit beta"]').exists()).toBe(false);
  });

  it("keeps the form open when someone else changed the flag", async () => {
    const { wrapper } = await mountView(manager, () => Response.json({ message: "conflict" }, { status: 409 }));
    await wrapper.get('button[aria-label="Edit beta"]').trigger("click");
    await wrapper.get('form[aria-label="Edit beta"]').trigger("submit");
    await flushPromises();
    expect(wrapper.find('form[aria-label="Edit beta"]').exists()).toBe(true);
    expect(wrapper.find('[role="alert"]').exists()).toBe(true);
  });

  it("deletes only after confirmation", async () => {
    const { wrapper, writes } = await mountView(manager, () => new Response(null, { status: 204 }));
    await wrapper.get('button[aria-label="Delete beta"]').trigger("click");
    expect(await answerConfirm(false)).toEqual({ title: 'Delete "beta"?', description: "Code that checks it will treat the feature as off." });
    expect(writes()).toEqual([]);
    await wrapper.get('button[aria-label="Delete beta"]').trigger("click");
    await answerConfirm(true);
    await flushPromises();
    expect(writes()).toEqual([{ path: "/feature-flags/beta", method: "DELETE", body: undefined }]);
    expect(wrapper.text()).toContain("No feature flags yet");
  });
});
