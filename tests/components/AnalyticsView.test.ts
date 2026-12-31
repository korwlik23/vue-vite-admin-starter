import { flushPromises, mount } from "@vue/test-utils";
import { describe, expect, it, vi } from "vitest";

import { axisTop } from "@/modules/analytics/chart-scale";
import AnalyticsView from "@/modules/analytics/views/AnalyticsView.vue";
import type { APIClient } from "@/shared/api/client";

const report = {
  from: "2026-12-31", to: "2027-01-01", total: 1200,
  days: [{ date: "2026-12-31", views: 200 }, { date: "2027-01-01", views: 1000 }],
  pages: [{ locale: "th", path: "/บริการ", views: 900 }, { locale: "en", path: "*", views: 300 }],
};

async function open(answer: () => Response) {
  const request = vi.fn(async () => answer());
  const wrapper = mount(AnalyticsView, { props: { client: { request } as unknown as APIClient } });
  await flushPromises();
  return { wrapper, request };
}

describe("analytics", () => {
  it("shows the total, the days and the pages, and asks again for another range", async () => {
    const { wrapper, request } = await open(() => Response.json(report));
    expect(request).toHaveBeenLastCalledWith("/analytics/report?days=30");
    expect(wrapper.text()).toContain("1,200");
    expect(wrapper.text()).toContain("/บริการ th");
    expect(wrapper.text()).toContain("Other pages");
    expect(wrapper.findAll(".views-chart__bar").map((bar) => bar.attributes("style"))).toEqual(["block-size: 20%;", "block-size: 100%;"]);
    await wrapper.get('input[value="7"]').trigger("change");
    await flushPromises();
    expect(request).toHaveBeenLastCalledWith("/analytics/report?days=7");
  });

  it("reads a day with the keyboard", async () => {
    const { wrapper } = await open(() => Response.json(report));
    const plot = wrapper.get(".views-chart__plot");
    await plot.trigger("keydown", { key: "ArrowLeft" });
    expect(wrapper.get('[role="status"]').text()).toContain("1,000");
    await plot.trigger("keydown", { key: "ArrowLeft" });
    expect(wrapper.get('[role="status"]').text()).toContain("200");
  });

  it("explains an empty report and a failure", async () => {
    expect((await open(() => Response.json({ ...report, total: 0, pages: [] }))).wrapper.text()).toContain("No page views yet");
    expect((await open(() => Response.json({}, { status: 500 }))).wrapper.find('[role="alert"]').exists()).toBe(true);
  });

  it.each([[0, 2], [3, 4], [7, 10], [11, 20], [21, 40], [101, 200], [4200, 5000]])("ends the axis for %i at %i", (highest, top) => {
    expect(axisTop(highest)).toBe(top);
  });
});
