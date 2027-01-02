import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import { defineComponent, ref } from "vue";

import UiPinInput from "@/shared/components/ui/UiPinInput.vue";

function open(initial: string) {
  const code = ref(initial);
  const wrapper = mount(defineComponent({
    components: { UiPinInput },
    setup: () => ({ code }),
    template: '<UiPinInput id="code" v-model="code" />',
  }), { attachTo: document.body });
  const boxes = () => wrapper.findAll<HTMLInputElement>(".ui-pin__box");
  return { code, wrapper, boxes, shown: () => boxes().map((box) => box.element.value) };
}

describe("UiPinInput", () => {
  it("leaves a gap when a middle digit is deleted, and takes the new digit there", async () => {
    const { code, wrapper, boxes, shown } = open("123456");
    await boxes()[2]!.trigger("keydown", { key: "Backspace" });
    expect(shown()).toEqual(["1", "2", "", "4", "5", "6"]);
    expect(code.value).toBe("12456");
    await boxes()[2]!.setValue("9");
    expect(shown()).toEqual(["1", "2", "9", "4", "5", "6"]);
    expect(code.value).toBe("129456");
    wrapper.unmount();
  });

  it("follows the parent when it clears or replaces the code", async () => {
    const { code, wrapper, shown } = open("123456");
    code.value = "";
    await wrapper.vm.$nextTick();
    expect(shown()).toEqual(["", "", "", "", "", ""]);
    code.value = "42";
    await wrapper.vm.$nextTick();
    expect(shown()).toEqual(["4", "2", "", "", "", ""]);
    wrapper.unmount();
  });
});
