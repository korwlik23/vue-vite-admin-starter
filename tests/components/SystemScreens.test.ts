import { flushPromises, mount } from "@vue/test-utils";
import { afterEach, describe, expect, it, vi } from "vitest";

import AuditEventsView from "@/modules/audit/views/AuditEventsView.vue";
import CatalogEditorView from "@/modules/localization/views/CatalogEditorView.vue";
import LocalesView from "@/modules/localization/views/LocalesView.vue";
import JobsView from "@/modules/operations/views/JobsView.vue";
import SettingsView from "@/modules/settings/views/SettingsView.vue";
import type { APIClient } from "@/shared/api/client";
import { answerConfirm } from "../fixtures/confirm";

vi.mock("vue-router", () => ({ onBeforeRouteLeave: vi.fn() }));

type Handler = (path: string, init?: RequestInit) => Response | undefined;

function clientWith(handler: Handler) {
  const request = vi.fn<(path: string, init?: RequestInit) => Promise<Response>>(async (path, init) =>
    handler(path, init) ?? Response.json({ message: `unexpected ${path}` }, { status: 500 }));
  return { client: { request } as unknown as APIClient, request };
}

function bodyOf(init: RequestInit | undefined): Record<string, unknown> {
  return JSON.parse(String(init?.body ?? "{}")) as Record<string, unknown>;
}

function buttonNamed(wrapper: ReturnType<typeof mount>, label: string) {
  return wrapper.get(`button[aria-label="${label}"]`);
}

const english = { id: "l-en", code: "en", name: "English", direction: "ltr", enabled: true, selectable: true, default: true, version: 3 };
const thai = { id: "l-th", code: "th", name: "ไทย", direction: "ltr", enabled: true, selectable: true, default: false, version: 5 };

afterEach(() => vi.restoreAllMocks());

describe("languages", () => {
  it("takes a language out of the switcher when turning it off, as the API requires", async () => {
    const { client, request } = clientWith((path, init) => {
      if (path === "/locales") return Response.json({ items: [english, thai] });
      if (path === "/locales/l-th/status" && init?.method === "PATCH") {
        return Response.json({ id: "l-th", enabled: false, selectable: false, version: 6 });
      }
      return undefined;
    });
    const wrapper = mount(LocalesView, { props: { client } });
    await flushPromises();

    expect(wrapper.find('button[aria-label="Turn off English"]').exists()).toBe(false);
    await buttonNamed(wrapper, "Turn off ไทย").trigger("click");
    await answerConfirm(true);
    await flushPromises();

    const write = request.mock.calls.find(([path]) => path === "/locales/l-th/status");
    expect(bodyOf(write?.[1])).toEqual({ enabled: false, selectable: false, expected_version: 5 });
    expect(wrapper.text()).toContain("ไทย is off.");
  });

  it("reads the registry again after a new default, since both rows get new versions", async () => {
    let reads = 0;
    const { client } = clientWith((path, init) => {
      if (path === "/locales") {
        reads += 1;
        return Response.json({ items: reads === 1 ? [english, thai] : [
          { ...english, default: false, version: 4 }, { ...thai, default: true, version: 6 },
        ] });
      }
      if (path === "/locales/l-th/default" && init?.method === "PUT") {
        return Response.json({ locale_id: "l-th", previous_default_locale_id: "l-en", version: 6 });
      }
      return undefined;
    });
    const wrapper = mount(LocalesView, { props: { client } });
    await flushPromises();
    await buttonNamed(wrapper, "Make ไทย the default language").trigger("click");
    await answerConfirm(true);
    await flushPromises();

    expect(reads).toBe(2);
    expect(wrapper.find('button[aria-label="Turn off English"]').exists()).toBe(true);
  });
});

describe("translations", () => {
  it("saves to the catalog that was opened, even after the language picker changes", async () => {
    const { client, request } = clientWith((path, init) => {
      if (path === "/locales") return Response.json({ items: [english, thai] });
      if (path.startsWith("/localization/catalog?")) {
        return Response.json({ locale: "en", category: "common", version: 2, entries: { "actions.save": "Save" } });
      }
      if (path === "/localization/catalog" && init?.method === "PUT") {
        return Response.json({ locale: "en", category: "common", version: 3 });
      }
      return undefined;
    });
    const wrapper = mount(CatalogEditorView, { props: { client } });
    await flushPromises();

    await wrapper.get('input[aria-label="Text for actions.save"]').setValue("Save now");
    await wrapper.get("#catalog-locale").setValue("th");
    const save = wrapper.findAll("button").find((button) => button.text() === "Save translations");
    await save!.trigger("click");
    await flushPromises();

    const write = request.mock.calls.find(([path, init]) => path === "/localization/catalog" && init?.method === "PUT");
    expect(bodyOf(write?.[1])).toMatchObject({ locale: "en", category: "common", expected_version: 2 });
    wrapper.unmount();
  });
});

describe("background jobs", () => {
  it("refuses a payload that is not a JSON object before calling the API", async () => {
    const { client, request } = clientWith((path) => path === "/operations/jobs" ? Response.json({ items: [] }) : undefined);
    const wrapper = mount(JobsView, { props: { client } });
    await flushPromises();

    await wrapper.get("#job-name").setValue("media.cleanup");
    await wrapper.get("#job-payload").setValue("[1, 2]");
    await wrapper.get('form[aria-label="Queue a job"]').trigger("submit");
    await flushPromises();

    expect(request.mock.calls.filter(([, init]) => init?.method === "POST")).toHaveLength(0);
    expect(wrapper.text()).toContain("The input must be a JSON object");
  });

  it("reads the list again after a retry instead of guessing the new state", async () => {
    const at = "2026-11-01T00:00:00Z";
    const failed = { id: "j-1", name: "media.cleanup", payload: {}, state: "failed", attempts: 2, last_error: "disk full", created_at: at, updated_at: at };
    let reads = 0;
    const { client } = clientWith((path, init) => {
      if (path === "/operations/jobs") {
        reads += 1;
        return Response.json({ items: [reads === 1 ? failed : { ...failed, state: "queued", last_error: null }] });
      }
      if (path === "/operations/jobs/j-1/retry" && init?.method === "POST") return new Response(null, { status: 204 });
      return undefined;
    });
    const wrapper = mount(JobsView, { props: { client } });
    await flushPromises();
    await buttonNamed(wrapper, "Retry media.cleanup").trigger("click");
    await flushPromises();

    expect(reads).toBe(2);
    expect(wrapper.text()).toContain("Queued");
    expect(wrapper.text()).not.toContain("disk full");
  });
});

describe("audit log", () => {
  it("keeps the applied filters when loading the next page", async () => {
    const at = "2026-11-01T00:00:00Z";
    const event = (id: string) => ({ id, scope: "system", actor_type: "user", actor_id: "u-1", action: "auth.login", operation_id: "op", occurred_at: at, recorded_at: at, data: { email: "x@example.test", result: "ok" } });
    const { client, request } = clientWith((path) => {
      if (!path.startsWith("/audit/events")) return undefined;
      return path.includes("cursor=")
        ? Response.json({ items: [event("e-2")], next_cursor: null })
        : Response.json({ items: [event("e-1")], next_cursor: "c-1" });
    });
    const wrapper = mount(AuditEventsView, { props: { client } });
    await flushPromises();
    await wrapper.get("#audit-action").setValue("auth.login");
    await wrapper.get('form[aria-label="Filter events"]').trigger("submit");
    await flushPromises();
    await wrapper.get("#audit-action").setValue("something.else");
    const more = wrapper.findAll("button").find((button) => button.text() === "Load more");
    await more!.trigger("click");
    await flushPromises();

    expect(request).toHaveBeenLastCalledWith("/audit/events?cursor=c-1&limit=50&action=auth.login");
    expect(wrapper.text()).not.toContain("x@example.test");
    expect(wrapper.text()).toContain("result");
  });
});

describe("settings", () => {
  it("enables Save only for a changed row and sends that row's version", async () => {
    const { client, request } = clientWith((path, init) => {
      if (path === "/settings") return Response.json({ items: [{ key: "site.name", value: "Baan", version: 7 }] });
      if (path === "/settings/site.name" && init?.method === "PUT") return Response.json({ key: "site.name", value: "Baan Noi", version: 8 });
      return undefined;
    });
    const wrapper = mount(SettingsView, { props: { client } });
    await flushPromises();

    const save = buttonNamed(wrapper, "Save site.name");
    expect(save.attributes("disabled")).toBeDefined();
    await wrapper.get("#setting-site\\.name").setValue("Baan Noi");
    await wrapper.get('form[aria-label="site.name"]').trigger("submit");
    await flushPromises();

    const write = request.mock.calls.find(([path]) => path === "/settings/site.name");
    expect(bodyOf(write?.[1])).toEqual({ value: "Baan Noi", expected_version: 7 });
    expect(wrapper.text()).toContain("site.name saved.");
    expect(buttonNamed(wrapper, "Save site.name").attributes("disabled")).toBeDefined();
  });
});
