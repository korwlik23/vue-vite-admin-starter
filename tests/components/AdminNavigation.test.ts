import { flushPromises, mount } from "@vue/test-utils";
import { createMemoryHistory, createRouter } from "vue-router";
import { describe, expect, it } from "vitest";

import AdminShell from "@/app/layouts/AdminShell.vue";
import LocaleSwitcher from "@/shared/components/shell/LocaleSwitcher.vue";
import Sidebar from "@/shared/components/shell/Sidebar.vue";
import { createI18n } from "@/i18n/i18n";

describe("U13B", () => {
  it("exposes mobile disclosure state and closes it with Escape", async () => {
    const wrapper = mount(AdminShell);
    const toggle = wrapper.get('button[aria-controls="admin-navigation"]');

    expect(toggle.attributes("aria-expanded")).toBe("false");
    await toggle.trigger("click");
    expect(toggle.attributes("aria-expanded")).toBe("true");
    await wrapper.get(".admin-shell").trigger("keydown", { key: "Escape" });
    expect(toggle.attributes("aria-expanded")).toBe("false");
  });

  it("switches the admin language from the header control", async () => {
    const i18n = createI18n({ locale: "en" });
    const wrapper = mount(LocaleSwitcher, { global: { plugins: [i18n] } });

    expect(wrapper.get('button[lang="en"]').attributes("aria-pressed")).toBe("true");
    await wrapper.get('button[lang="th"]').trigger("click");
    expect(i18n.locale.value).toBe("th");
    expect(wrapper.get('button[lang="th"]').attributes("aria-pressed")).toBe("true");
    expect(wrapper.get('[role="group"]').attributes("aria-label")).toBe("ภาษา");
  });

  it("uses exact SPA navigation so Foundation is not current on nested routes", async () => {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: "/", component: {} },
        { path: "/authorization/roles", component: {} },
      ],
    });
    await router.push("/authorization/roles");
    await router.isReady();
    const wrapper = mount(Sidebar, {
      props: { items: [
        { id: "foundation", labelKey: "navigation.item.foundation", href: "/", group: "overview", icon: "dashboard" },
        { id: "roles", labelKey: "navigation.item.roles", href: "/authorization/roles", group: "people", icon: "roles" },
      ] },
      global: { plugins: [router] },
    });
    expect(wrapper.get('a[href="/"]').attributes("aria-current")).toBeUndefined();
    expect(wrapper.get('a[href="/authorization/roles"]').attributes("aria-current")).toBe("page");
    await wrapper.get('a[href="/"]').trigger("click");
    await flushPromises();
    expect(router.currentRoute.value.path).toBe("/");
  });

  it("groups links under translated section headings", async () => {
    const router = createRouter({ history: createMemoryHistory(), routes: [{ path: "/:p(.*)*", component: {} }] });
    await router.push("/");
    const wrapper = mount(Sidebar, {
      props: { items: [
        { id: "users", labelKey: "navigation.item.users", href: "/users", group: "people", icon: "users" },
        { id: "foundation", labelKey: "navigation.item.foundation", href: "/", group: "overview", icon: "dashboard" },
      ] },
      global: { plugins: [router, createI18n({ locale: "th" })] },
    });
    expect(wrapper.findAll("h2").map((heading) => heading.text())).toEqual(["ภาพรวม", "ผู้ใช้"]);
    expect(wrapper.get('a[href="/"]').text()).toBe("แดชบอร์ด");
  });
});
