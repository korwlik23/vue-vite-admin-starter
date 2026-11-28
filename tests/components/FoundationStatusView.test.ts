import { mount } from "@vue/test-utils";
import { describe, expect, it, vi } from "vitest";

import FoundationStatusView from "@/modules/operations/views/FoundationStatusView.vue";

describe("U13D", () => {
  it("renders the account, enabled modules and only permitted quick actions", () => {
    const wrapper = mount(FoundationStatusView, {
      props: {
        state: "success",
        account: { name: "Personal workspace", slug: "personal" },
        enabledModules: ["localization", "operations"],
        navigationItems: [
          { id: "catalog", labelKey: "navigation.item.catalog", href: "/localization/catalog", group: "system", icon: "translations" },
        ],
        retry: vi.fn(),
      },
      global: { stubs: { RouterLink: { props: ["to"], template: '<a :href="to"><slot /></a>' } } },
    });

    expect(wrapper.text()).toContain("Personal workspace");
    expect(wrapper.text()).toContain("localization");
    expect(wrapper.get('a[href="/localization/catalog"]').text()).toContain("Edit translations");
    expect(wrapper.find('a[href="/users"]').exists()).toBe(false);
  });

  it("uses explicit loading and retryable error states", async () => {
    const retry = vi.fn();
    const loading = mount(FoundationStatusView, {
      props: { state: "loading", retry },
    });
    const error = mount(FoundationStatusView, {
      props: { state: "error", retry },
    });

    expect(loading.get('[role="status"]').element.tagName).toBe("DIV");
    await error.get("button").trigger("click");
    expect(retry).toHaveBeenCalledOnce();
  });
});
