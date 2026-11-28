import { flushPromises, mount, RouterLinkStub } from "@vue/test-utils";
import { describe, expect, it, vi } from "vitest";

import UsersView from "@/modules/identity/views/UsersView.vue";
import type { APIClient } from "@/shared/api/client";

const user = {
  id: "user-1", email: "person@example.test", status: "active" as const, authorization_version: 1,
  created_at: "2026-11-28T00:00:00Z", updated_at: "2026-11-28T00:00:00Z",
};
const list = {
  items: [{ ...user, membership_count: 1, active_membership_count: 1 }],
  page: { page: 1, per_page: 50, total_items: 1, total_pages: 1 },
};
const detail = {
  user,
  profile: {
    display_name: "Person", timezone: "UTC", preferred_locale: "en", version: 1,
    created_at: "2026-11-28T00:00:00Z", updated_at: "2026-11-28T00:00:00Z",
  },
  email_verified: true,
  memberships: [],
};

describe("users list lifecycle entry points", () => {
  it("links to invite, edit and password reset screens", async () => {
    const request = vi.fn().mockResolvedValueOnce(Response.json(list)).mockResolvedValueOnce(Response.json(detail));
    const wrapper = mount(UsersView, {
      props: { client: { request } as unknown as APIClient },
      global: { stubs: { RouterLink: RouterLinkStub } },
    });
    await flushPromises();
    const targets = () => wrapper.findAllComponents(RouterLinkStub).map((link) => link.props("to"));
    expect(targets()).toContain("/users/new");

    await wrapper.get("tbody button").trigger("click");
    await flushPromises();
    expect(targets()).toEqual(expect.arrayContaining(["/users/user-1/edit", "/users/user-1/password-reset"]));
  });
});
