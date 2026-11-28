import { flushPromises, mount, RouterLinkStub } from "@vue/test-utils";
import { defineComponent, h } from "vue";
import { createMemoryHistory, createRouter } from "vue-router";
import { describe, expect, it, vi } from "vitest";

import CMSRouteLoader from "@/app/router/cms/CMSRouteLoader.vue";
import type { Menu } from "@/modules/navigation/api/menus.client";
import MenuEditorView from "@/modules/navigation/views/MenuEditorView.vue";
import type { APIClient } from "@/shared/api/client";

async function mountLoader(view: ReturnType<typeof defineComponent> | typeof MenuEditorView, factory: unknown) {
  const router = createRouter({ history: createMemoryHistory(), routes: [{ path: "/:pathMatch(.*)*", component: {} }] });
  await router.push("/navigation/menus/menu-1");
  return mount(CMSRouteLoader, {
    props: { view, client: {} as APIClient, factory: factory as never },
    global: { plugins: [router], stubs: { RouterLink: RouterLinkStub } },
  });
}

describe("CMS route loader", () => {
  it("hands the view its action props on the very first render", async () => {
    const save = vi.fn();
    const firstRender: Record<string, unknown>[] = [];
    const Probe = defineComponent({
      props: { save: { type: Function, required: true }, loading: Boolean },
      setup(props) {
        firstRender.push({ ...props });
        return () => h("p", props.loading ? "loading" : "ready");
      },
    });
    const wrapper = await mountLoader(Probe, () => ({ initial: { save }, load: async () => ({}) }));

    expect(firstRender[0]).toMatchObject({ save, loading: true });
    await flushPromises();
    expect(wrapper.text()).toBe("ready");
  });

  it("opens the menu editor while its menu is still loading", async () => {
    let resolve!: (value: { menu: Menu }) => void;
    const pending = new Promise<{ menu: Menu }>((done) => { resolve = done; });
    const wrapper = await mountLoader(MenuEditorView, () => ({ initial: { save: vi.fn() }, load: () => pending }));

    expect(wrapper.find('[role="status"]').exists()).toBe(true);
    resolve({ menu: { id: "menu-1", account_id: "a", locale_id: "l", key: "primary", name: "Primary", enabled: true, version: 2, created_at: "x", updated_at: "x", items: [] } });
    await flushPromises();
    expect(wrapper.get("h1").text()).toContain("Primary");
  });
});
