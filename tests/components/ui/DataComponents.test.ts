import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";

import UiAvatar from "@/shared/components/ui/UiAvatar.vue";
import UiDataTable from "@/shared/components/ui/UiDataTable.vue";
import UiPagination from "@/shared/components/ui/UiPagination.vue";
import UiProgress from "@/shared/components/ui/UiProgress.vue";
import UiSelectionBar from "@/shared/components/ui/UiSelectionBar.vue";
import UiStepper from "@/shared/components/ui/UiStepper.vue";

const base = {
  caption: "Pages",
  columns: [{ key: "title", label: "Title", sortable: true }, { key: "views", label: "Views" }],
  rows: [{ id: "b", title: "Blog", views: 2 }, { id: "a", title: "About", views: 1 }],
  rowKey: (row: object) => (row as { id: string }).id,
  rowLabel: (row: object) => (row as { title: string }).title,
};

describe("UiDataTable", () => {
  it("sorts by the active column and asks for the other direction on the next click", async () => {
    const wrapper = mount(UiDataTable, { props: { ...base, sort: { key: "title", direction: "asc" } } });
    expect(wrapper.findAll("tbody th").map((cell) => cell.text())).toEqual(["About", "Blog"]);
    expect(wrapper.get("thead th").attributes("aria-sort")).toBe("ascending");
    await wrapper.get("thead button").trigger("click");
    expect(wrapper.emitted("update:sort")).toEqual([[{ key: "title", direction: "desc" }]]);
  });

  it("selects one row, and all rows from the header", async () => {
    const wrapper = mount(UiDataTable, { props: { ...base, selected: [] } });
    await wrapper.get('input[aria-label="Select Blog"]').setValue(true);
    await wrapper.get('input[aria-label="Select all"]').setValue(true);
    expect(wrapper.emitted("update:selected")).toEqual([[["b"]], [["b", "a"]]]);
  });

  it("marks the header box as partly ticked while only some rows are selected", async () => {
    const wrapper = mount(UiDataTable, { props: { ...base, selected: ["b"] } });
    const all = wrapper.get<HTMLInputElement>('input[aria-label="Select all"]');
    expect(all.element.indeterminate).toBe(true);
    await wrapper.setProps({ selected: ["a", "b"] });
    expect(all.element.indeterminate).toBe(false);
    expect(all.element.checked).toBe(true);
  });

  it("shows a loading state and an empty state instead of rows", async () => {
    const wrapper = mount(UiDataTable, { props: { ...base, loading: true } });
    expect(wrapper.attributes("aria-busy")).toBe("true");
    expect(wrapper.text()).not.toContain("Blog");
    await wrapper.setProps({ loading: false, rows: [] });
    expect(wrapper.text()).toContain("Nothing to show");
  });
});

describe("other data components", () => {
  it("counts selected rows and hides when there are none", async () => {
    const wrapper = mount(UiSelectionBar, { props: { count: 2 } });
    expect(wrapper.get('[role="status"]').text()).toBe("2 selected");
    await wrapper.setProps({ count: 0 });
    expect(wrapper.find("strong").exists()).toBe(false);
  });

  it("pages forward, stops at the ends, and disappears for one page", async () => {
    const wrapper = mount(UiPagination, { props: { page: 1, pageCount: 3 } });
    expect(wrapper.get('[aria-label="Previous page"]').attributes("disabled")).toBeDefined();
    expect(wrapper.get('[aria-current="page"]').text()).toBe("1");
    await wrapper.get('[aria-label="Next page"]').trigger("click");
    expect(wrapper.emitted("update:page")).toEqual([[2]]);
    await wrapper.setProps({ pageCount: 1 });
    expect(wrapper.find("nav").exists()).toBe(false);
  });

  it("clamps progress and leaves the value out while it is unknown", async () => {
    const wrapper = mount(UiProgress, { props: { label: "Upload", value: 140 } });
    expect(wrapper.get('[role="progressbar"]').attributes("aria-valuenow")).toBe("100");
    await wrapper.setProps({ value: undefined });
    expect(wrapper.get('[role="progressbar"]').attributes("aria-valuenow")).toBeUndefined();
  });

  it("falls back to initials, skipping Thai leading vowels", async () => {
    expect(mount(UiAvatar, { props: { name: "แพรว ใจดี" } }).text()).toBe("พจ");
    const wrapper = mount(UiAvatar, { props: { name: "Ana Lee", src: "/missing.png" } });
    await wrapper.get("img").trigger("error");
    expect(wrapper.text()).toBe("AL");
  });

  it("marks the current step", () => {
    const wrapper = mount(UiStepper, { props: { label: "Steps", current: 1, steps: [{ title: "One" }, { title: "Two" }] } });
    expect(wrapper.get('[aria-current="step"]').text()).toContain("Two");
  });
});
