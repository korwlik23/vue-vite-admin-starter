import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";

import { buildCompactTabs, compactBackLink, pathBelongsTo, type AdminNavigationItem } from "@/app/navigation";
import UiSheet from "@/shared/components/ui/UiSheet.vue";
import UiSwitch from "@/shared/components/ui/UiSwitch.vue";
import UiTableFrame from "@/shared/components/ui/UiTableFrame.vue";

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

describe("compact back link", () => {
  const tabs = buildCompactTabs([
    item("foundation", "/", "overview"),
    item("publishing", "/publishing/content", "content"),
    item("media", "/media", "content"),
    item("users", "/users", "people"),
  ]);
  const back = (path: string) => compactBackLink(path, tabs);

  it("has no back link on tab roots", () => {
    expect(back("/")).toBeUndefined();
    expect(back("/users")).toBeUndefined();
    expect(back("/m/content")).toBeUndefined();
  });

  it("goes from a sub-page to its screen and from a screen to its section menu", () => {
    expect(back("/users/u-1/edit")).toEqual({ href: "/users", labelKey: "navigation.item.users" });
    expect(back("/media")).toEqual({ href: "/m/content", labelKey: "navigation.group.content" });
  });

  it("sends screens that are not in the menu back to the listed screen of the same area", () => {
    expect(back("/publishing/review")).toEqual({ href: "/publishing/content", labelKey: "navigation.item.publishing" });
    expect(back("/publishing/schedules")).toEqual({ href: "/publishing/content", labelKey: "navigation.item.publishing" });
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

describe("stacked tables", () => {
  it("captions each cell with its visible column heading and leaves actions uncaptioned", () => {
    const wrapper = mount(UiTableFrame, {
      props: { stack: true },
      slots: {
        default: `<table><thead><tr><th scope="col">Job</th><th scope="col">Status</th>
          <th scope="col"><span class="sr-only">Actions</span></th></tr></thead>
          <tbody><tr><th scope="row">media.cleanup</th><td>Done</td><td data-stack="actions">Retry</td></tr></tbody></table>`,
      },
    });
    const cells = wrapper.findAll("tbody tr > *");
    expect(cells.map((cell) => cell.attributes("data-label"))).toEqual([undefined, "Status", undefined]);
  });
});
