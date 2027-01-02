import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";

import { UiDatePicker, UiDateTimePicker, UiTimeInput } from "@/shared/components/ui";

describe("time and date with time", () => {
  it("builds HH:MM from the two lists and keeps a minute that is off the step", async () => {
    const wrapper = mount(UiTimeInput, { props: { id: "t", modelValue: "08:07", minuteStep: 15 } });
    const [hour, minute] = wrapper.findAll("select");
    expect(minute!.findAll("option").map((option) => option.text())).toEqual(["00", "07", "15", "30", "45"]);
    await hour!.setValue("17");
    await minute!.setValue("30");
    expect(wrapper.emitted("update:modelValue")).toEqual([["17:07"], ["08:30"]]);
  });

  it("starts at :00 when the hour is chosen first", async () => {
    const wrapper = mount(UiTimeInput, { props: { id: "t", modelValue: "" } });
    const [hour, minute] = wrapper.findAll("select");
    expect(minute!.attributes("disabled")).toBeDefined();
    await hour!.setValue("06");
    expect(wrapper.emitted("update:modelValue")).toEqual([["06:00"]]);
  });

  it("joins day and time, and starts a new day at the default time", async () => {
    const wrapper = mount(UiDateTimePicker, { props: { id: "at", modelValue: "", defaultTime: "08:30" } });
    expect(wrapper.find("select").attributes("disabled")).toBeDefined();
    wrapper.getComponent(UiDatePicker).vm.$emit("update:modelValue", "2027-02-03");
    await wrapper.setProps({ modelValue: "2027-02-03T08:30" });
    wrapper.getComponent(UiDatePicker).vm.$emit("update:modelValue", "2027-02-04");
    await wrapper.findAll("select")[1]!.setValue("45");
    expect(wrapper.emitted("update:modelValue")).toEqual([["2027-02-03T08:30"], ["2027-02-04T08:30"], ["2027-02-03T08:45"]]);
  });

  it("clears only when allowed and something is chosen", async () => {
    const wrapper = mount(UiDateTimePicker, { props: { id: "at", modelValue: "2027-02-03T08:30" } });
    expect(wrapper.find('button[aria-label="Clear"]').exists()).toBe(false);
    await wrapper.setProps({ clearable: true });
    await wrapper.get('button[aria-label="Clear"]').trigger("click");
    expect(wrapper.emitted("update:modelValue")).toEqual([[""]]);
    await wrapper.setProps({ modelValue: "" });
    expect(wrapper.find('button[aria-label="Clear"]').exists()).toBe(false);
  });
});
