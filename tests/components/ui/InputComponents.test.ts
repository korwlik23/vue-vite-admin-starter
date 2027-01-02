import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";

import UiDropzone from "@/shared/components/ui/UiDropzone.vue";
import UiFileInput from "@/shared/components/ui/UiFileInput.vue";
import UiNumberInput from "@/shared/components/ui/UiNumberInput.vue";
import UiPasswordInput from "@/shared/components/ui/UiPasswordInput.vue";
import UiRadioCards from "@/shared/components/ui/UiRadioCards.vue";
import UiSearchInput from "@/shared/components/ui/UiSearchInput.vue";

describe("inputs with extras", () => {
  it("clears a search, and offers that only when there is text", async () => {
    const wrapper = mount(UiSearchInput, { props: { modelValue: "", label: "Search" } });
    expect(wrapper.find("button").exists()).toBe(false);
    await wrapper.setProps({ modelValue: "menu" });
    await wrapper.get('button[aria-label="Clear"]').trigger("click");
    expect(wrapper.emitted("update:modelValue")).toEqual([[""]]);
  });

  it("returns to the search box after clearing it", async () => {
    const wrapper = mount(UiSearchInput, { props: { modelValue: "menu", label: "Search" }, attachTo: document.body });
    await wrapper.get('button[aria-label="Clear"]').trigger("click");
    expect(document.activeElement).toBe(wrapper.get("input").element);
    wrapper.unmount();
  });

  it("shows the kept number again when the box is left empty", async () => {
    const wrapper = mount(UiNumberInput, { props: { id: "n", modelValue: 40, min: 0, max: 100 } });
    const input = wrapper.get<HTMLInputElement>("input#n");
    await input.setValue("");
    await input.trigger("blur");
    expect(wrapper.emitted("update:modelValue")).toBeUndefined();
    expect(input.element.value).toBe("40");
    await input.setValue("250");
    await input.trigger("blur");
    expect(wrapper.emitted("update:modelValue")).toEqual([[100]]);
  });

  it("reveals a password only on request", async () => {
    const wrapper = mount(UiPasswordInput, { props: { modelValue: "secret" }, attrs: { id: "pw" } });
    expect(wrapper.get("input#pw").attributes("type")).toBe("password");
    await wrapper.get('button[aria-label="Show password"]').trigger("click");
    expect(wrapper.get("input").attributes("type")).toBe("text");
    expect(wrapper.get("button").attributes("aria-pressed")).toBe("true");
  });

  it("chooses a card", async () => {
    const wrapper = mount(UiRadioCards, { props: { modelValue: "a", name: "x", label: "Who", options: [{ value: "a", label: "A" }, { value: "b", label: "B" }] } });
    await wrapper.get('input[value="b"]').setValue();
    expect(wrapper.emitted("update:modelValue")).toEqual([["b"]]);
  });

  it("takes matching dropped files, reports the rest, and ignores drops while disabled", async () => {
    const png = new globalThis.File(["x"], "a.png", { type: "image/png" });
    const exe = new globalThis.File(["x"], "b.exe", { type: "application/octet-stream" });
    const wrapper = mount(UiDropzone, { props: { id: "drop", accept: "image/*", multiple: true } });
    await wrapper.trigger("drop", { dataTransfer: { files: [png, exe] } });
    expect(wrapper.emitted("files")).toEqual([[[png]]]);
    expect(wrapper.emitted("reject")).toEqual([[[exe]]]);
    await wrapper.setProps({ disabled: true });
    await wrapper.trigger("drop", { dataTransfer: { files: [png] } });
    expect(wrapper.emitted("files")).toHaveLength(1);
  });

  it("names the chosen file in the admin's own words, and passes attributes to the input", async () => {
    const wrapper = mount(UiFileInput, { props: { id: "file" }, attrs: { "aria-describedby": "hint" } });
    expect(wrapper.text()).toContain("No file chosen");
    const input = wrapper.get("input#file");
    expect(input.attributes("aria-describedby")).toBe("hint");
    Object.defineProperty(input.element, "files", { value: [new globalThis.File(["x"], "backup.json")], configurable: true });
    await input.trigger("change");
    expect(wrapper.text()).toContain("backup.json");
    expect(wrapper.emitted("change")).toHaveLength(1);
  });
});
