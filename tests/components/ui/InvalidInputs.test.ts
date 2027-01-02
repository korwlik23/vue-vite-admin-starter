import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import type { Component } from "vue";

import { UiCombobox, UiDatePicker, UiDateTimePicker, UiFileInput, UiNumberInput, UiPasswordInput, UiPinInput, UiSearchInput, UiTagsInput, UiTimeInput } from "@/shared/components/ui";

const inputs: [string, Component, Record<string, unknown>][] = [
  ["UiCombobox", UiCombobox, { modelValue: "", options: [] }],
  ["UiFileInput", UiFileInput, {}],
  ["UiNumberInput", UiNumberInput, { modelValue: 1 }],
  ["UiPinInput", UiPinInput, { modelValue: "" }],
  ["UiTagsInput", UiTagsInput, { modelValue: [] }],
  ["UiTimeInput", UiTimeInput, { modelValue: "" }],
];

describe("invalid inputs", () => {
  it.each(inputs)("%s says it is invalid and points at the field's error", async (_name, component, props) => {
    const wrapper = mount(component, { props: { id: "field", ...props } });
    expect(wrapper.find('[aria-invalid="true"]').exists()).toBe(false);
    await wrapper.setProps({ invalid: true });
    expect(wrapper.get('[aria-invalid="true"]').attributes("aria-describedby")).toBe("field-error");
  });

  it.each([["UiDatePicker", UiDatePicker], ["UiDateTimePicker", UiDateTimePicker]] as [string, Component][])(
    "%s points its button at the error and the chosen day", (_name, component) => {
      const wrapper = mount(component, { props: { id: "day", modelValue: "", invalid: true } });
      expect(wrapper.get("button#day").attributes("aria-describedby")).toBe("day-value day-error");
      expect(wrapper.get("button#day").classes()).toContain("ui-date--invalid");
    });

  it.each([["UiPasswordInput", UiPasswordInput, {}], ["UiSearchInput", UiSearchInput, { label: "Find" }]] as [string, Component, object][])(
    "%s passes invalid on", (_name, component, props) => {
      const wrapper = mount(component, { props: { modelValue: "", ...props }, attrs: { invalid: true } });
      expect(wrapper.get("input").attributes("aria-invalid")).toBe("true");
      expect(wrapper.get("input").classes()).toContain("ui-input--invalid");
    });
});
