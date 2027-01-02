import { flushPromises, mount, RouterLinkStub } from "@vue/test-utils";
import { createMemoryHistory, createRouter } from "vue-router";
import { describe, expect, it, vi } from "vitest";

import { createCMSRoutes } from "@/app/router/cms-routes";
import { contentEditAdapter } from "@/app/router/cms/adapters/content-editor";
import { createRouteAccess } from "@/app/router/guards/access";
import { createI18n } from "@/i18n/i18n";
import type { PublishingContentListItem } from "@/modules/publishing/api/content.client";
import ContentList from "@/modules/publishing/views/ContentList.vue";
import ScheduleView from "@/modules/publishing/views/ScheduleView.vue";
import type { APIClient } from "@/shared/api/client";
import UiDateTimePicker from "@/shared/components/ui/UiDateTimePicker.vue";
import UiSubnav from "@/shared/components/ui/UiSubnav.vue";
import { routeAccessKey } from "@/shared/permissions/route-access";
import { answerConfirm } from "../../fixtures/confirm";

const item = (overrides: Partial<PublishingContentListItem> = {}): PublishingContentListItem => ({
  content_id: "content-1",
  translation_id: "translation-1",
  account_id: "account-1",
  locale_id: "locale-th",
  kind: "page",
  content_key: "about",
  content_status: "draft",
  content_version: 7,
  translation_status: "draft",
  translation_version: 3,
  slug: "about",
  path: "/about",
  title: "About us",
  updated_at: "2026-08-02T00:00:00Z",
  ...overrides,
});

function routerWith(paths: string[]) {
  return createRouter({
    history: createMemoryHistory(),
    routes: paths.map((path) => ({ path, component: {} })),
  });
}

describe("content screens", () => {
  it("links every row to its editor and history in the chosen language", () => {
    const wrapper = mount(ContentList, {
      props: { items: [item()], locale: "th" },
      global: { stubs: { RouterLink: RouterLinkStub } },
    });
    const targets = wrapper.findAllComponents(RouterLinkStub).map((link) => link.props("to"));

    expect(targets).toContain("/publishing/content/content-1?locale=th");
    expect(targets).toContain("/publishing/content/content-1/revisions?locale=th");
    expect(targets).toContain("/publishing/content/new?locale=th");
  });

  it("renders module labels in Thai when the admin language is Thai", () => {
    const wrapper = mount(ContentList, {
      props: { items: [item({ translation_status: "published" })], locale: "th" },
      global: { plugins: [createI18n({ locale: "th" })], stubs: { RouterLink: RouterLinkStub } },
    });

    expect(wrapper.get("h1").text()).toBe("เนื้อหา");
    expect(wrapper.text()).toContain("เผยแพร่แล้ว");
    expect(wrapper.text()).toContain("หน้าเว็บ");
  });

  it("offers only scheduled translations and books them at the translation version", async () => {
    const createSchedule = vi.fn().mockResolvedValue({});
    const wrapper = mount(ScheduleView, {
      props: {
        content: [item(), item({ translation_id: "translation-2", title: "Launch", translation_status: "scheduled", translation_version: 5 })],
        createSchedule,
        cancelSchedule: vi.fn(),
      },
      global: { stubs: { RouterLink: RouterLinkStub } },
    });
    const options = wrapper.findAll('select[name="translation_id"] option').map((option) => option.text());
    expect(options.some((text) => text.includes("Launch"))).toBe(true);
    expect(options.some((text) => text.includes("About us"))).toBe(false);

    await wrapper.get('select[name="translation_id"]').setValue("translation-2");
    await wrapper.get("form").trigger("submit");
    expect(createSchedule).not.toHaveBeenCalled();
    expect(wrapper.text()).toContain("Choose when it goes live.");
    wrapper.getComponent(UiDateTimePicker).vm.$emit("update:modelValue", "2026-09-01T09:07");
    await flushPromises();
    await wrapper.get("form").trigger("submit");
    await flushPromises();

    expect(createSchedule).toHaveBeenCalledWith(expect.objectContaining({ translation_id: "translation-2", expected_version: 5, publish_at: new Date("2026-09-01T09:07").toISOString() }));
  });

  it("says that published content waits to come down, and what canceling that means", async () => {
    const schedule = {
      id: "schedule-1", account_id: "account-1", translation_id: "translation-1", expected_version: 2, idempotency_key: "key", attempts: 0,
      publish_at: "2026-09-01T09:00:00Z", unpublish_at: "2026-09-02T09:00:00Z", state: "pending" as const, phase: "unpublish" as const,
    };
    const wrapper = mount(ScheduleView, {
      props: { schedules: [schedule, { ...schedule, id: "schedule-2", state: "succeeded" }], createSchedule: vi.fn(), cancelSchedule: vi.fn() },
      global: { stubs: { RouterLink: RouterLinkStub } },
    });
    expect(wrapper.findAll("tbody .ui-badge").map((badge) => badge.text())).toEqual(["Live, coming down", "Taken down"]);
    await wrapper.get("tbody button").trigger("click");
    expect(await answerConfirm(true)).toEqual({ title: "Cancel the takedown?", description: "The content stays online." });
  });

  it("loads a translation for editing and saves against its translation version", async () => {
    const detail = { ...item(), excerpt: "", blocks: [{ type: "text" as const, data: { text: "Hello" } }], seo: { title: "About", description: "", canonical_url: "", robots: "index,follow" }, geo: { region: "", locality: "" }, aeo: { question: "", answer: "" } };
    const request = vi.fn(async () => new Response(JSON.stringify(detail), { status: 200, headers: { "content-type": "application/json" } }));
    const router = routerWith(["/publishing/content/:contentID"]);
    await router.push("/publishing/content/content-1?locale=th");
    const adapter = contentEditAdapter({ request } as unknown as APIClient, router.currentRoute.value);

    const loaded = await adapter.load?.();
    expect(loaded?.initial).toMatchObject({ locale: "th", translation_id: "translation-1", expected_version: 3, kind: "page" });

    const submit = adapter.initial.submit as (input: unknown) => Promise<unknown>;
    await submit(loaded?.initial);
    expect(request).toHaveBeenLastCalledWith("/publishing/pages/content-1", expect.objectContaining({ method: "PATCH" }));
  });

  it("registers the edit route with the write permission", () => {
    const routes = createCMSRoutes({ client: { request: vi.fn() } as unknown as APIClient });
    expect(routes.find((route) => route.name === "publishing-content-edit")?.meta).toMatchObject({
      requiredModule: "publishing",
      requiredPermission: "publishing.pages.write.own",
    });
  });
});

describe("module tabs", () => {
  it("hides tabs the person cannot open, and the bar when only one is left", async () => {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: "/a", component: {}, meta: { requiredModule: "publishing", requiredPermission: "publishing.pages.read.own" } },
        { path: "/b", component: {}, meta: { requiredModule: "publishing", requiredPermission: "publishing.pages.review.any" } },
        { path: "/c", component: {}, meta: { requiredModule: "publishing", requiredPermission: "publishing.pages.publish.any" } },
      ],
    });
    const permissions = ["publishing.pages.read.own", "publishing.pages.review.any"];
    const access = createRouteAccess(router, { enabledModuleIDs: () => ["publishing"], permissions: () => permissions });
    const items = [{ to: "/a", label: "A" }, { to: "/b", label: "B" }, { to: "/c", label: "C" }];

    const wrapper = mount(UiSubnav, {
      props: { label: "Sections", items },
      global: { plugins: [router], provide: { [routeAccessKey as symbol]: access } },
    });
    expect(wrapper.findAll("a").map((link) => link.text())).toEqual(["A", "B"]);

    permissions.pop();
    const single = mount(UiSubnav, {
      props: { label: "Sections", items },
      global: { plugins: [router], provide: { [routeAccessKey as symbol]: access } },
    });
    expect(single.find("nav").exists()).toBe(false);
  });
});
