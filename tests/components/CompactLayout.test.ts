import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";

import { buildCompactTabs, pathBelongsTo, type AdminNavigationItem } from "@/app/navigation";
import UiSheet from "@/shared/components/ui/UiSheet.vue";
import UiSwitch from "@/shared/components/ui/UiSwitch.vue";

const item = (id: string, href: string, group: AdminNavigationItem["group"]): AdminNavigationItem =>
  ({ id, href, group, icon: "settings", labelKey: `navigation.item.${id}` });

describe("compact tab bar model", () => {
  it("opens single-screen groups directly, larger groups through their menu, and always offers Account", () => {
    const tabs = buildCompactTabs([
      item("foundation", "/", "overview"),
      item("users", "/users", "people"),
      item("locales", "/localization/locales", "system"),
      item("settings", "/settings", "system"),
    ]);

    expect(tabs.map((tab) => [tab.group, tab.href])).toEqual([
      ["overview", "/"],
      ["people", "/users"],
      ["system", "/m/system"],
      ["account", "/m/account"],
    ]);
  });

  it("matches sub-pages to their screen but keeps the dashboard exact", () => {
    expect(pathBelongsTo("/users/u-1/edit", "/users")).toBe(true);
    expect(pathBelongsTo("/users-archive", "/users")).toBe(false);
    expect(pathBelongsTo("/settings", "/")).toBe(false);
  });
});

describe("iOS controls", () => {
  it("exposes the switch as role=switch with its state", async () => {
    const wrapper = mount(UiSwitch, { props: { modelValue: false, label: "Show in switcher" } });
    const button = wrapper.get('[role="switch"]');
    expect(button.attributes("aria-checked")).toBe("false");
    await button.trigger("click");
    expect(wrapper.emitted("update:modelValue")?.[0]).toEqual([true]);
  });

  it("emits the chosen action and closes the sheet", async () => {
    const wrapper = mount(UiSheet, {
      props: { open: true, title: "ไทย", cancelLabel: "Cancel", actions: [{ id: "default", label: "Make default" }] },
    });
    await wrapper.get("button.ui-sheet__action").trigger("click");
    expect(wrapper.emitted("select")?.[0]).toEqual(["default"]);
    expect(wrapper.emitted("close")).toHaveLength(1);
  });
});
