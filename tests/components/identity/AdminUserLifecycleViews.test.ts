import { flushPromises, mount as baseMount, RouterLinkStub } from "@vue/test-utils";
import { describe, expect, it, vi } from "vitest";

import AdminUserFormView from "@/modules/identity/views/AdminUserFormView.vue";
import AdminUserPasswordResetView from "@/modules/identity/views/AdminUserPasswordResetView.vue";
import type { APIClient } from "@/shared/api/client";

const detail = {
  user: {
    id: "user-1", email: "person@example.test", status: "active" as const,
    authorization_version: 1, created_at: "2026-11-28T00:00:00Z", updated_at: "2026-11-28T00:00:00Z",
  },
  profile: {
    display_name: "Person", timezone: "UTC", preferred_locale: "en", version: 1,
    created_at: "2026-11-28T00:00:00Z", updated_at: "2026-11-28T00:00:00Z",
  },
  email_verified: true,
  memberships: [],
};

function clientWith(...responses: Response[]) {
  const request = vi.fn();
  responses.forEach((response) => request.mockResolvedValueOnce(response));
  return { client: { request } as unknown as APIClient, request };
}

// The screens link back to the user list; a stub stands in for the router.
const mount: typeof baseMount = ((component: never, options: Record<string, unknown> = {}) =>
  baseMount(component, { ...options, global: { stubs: { RouterLink: RouterLinkStub } } })) as never;

describe("admin user lifecycle views", () => {
  it("shows edit loading, empty, and error states", async () => {
    let resolveRequest!: (response: Response) => void;
    const pendingClient = {
      request: vi.fn(() => new Promise<Response>((resolve) => { resolveRequest = resolve; })),
    } as unknown as APIClient;
    const loading = mount(AdminUserFormView, { props: { client: pendingClient, mode: "edit", userID: "user-1" } });
    expect(loading.text()).toContain("Loading user");
    resolveRequest(Response.json({ code: "not_found", message: "Missing" }, { status: 404 }));
    await flushPromises();
    expect(loading.text()).toContain("User not found");

    const failed = clientWith(Response.json({ code: "internal_error", message: "Unavailable" }, { status: 500 }));
    const error = mount(AdminUserFormView, { props: { client: failed.client, mode: "edit", userID: "user-1" } });
    await flushPromises();
    expect(error.get('[role="alert"]').text()).toContain("Unavailable");
  });

  it("creates an invited user and reports success without a password field", async () => {
    const api = clientWith(Response.json(detail, { status: 201 }));
    const wrapper = mount(AdminUserFormView, { props: { client: api.client, mode: "create" } });
    await wrapper.get("#email").setValue("person@example.test");
    await wrapper.get("#display-name").setValue("Person");
    await wrapper.get("#timezone").setValue("UTC");
    await wrapper.get("#preferred-locale").setValue("en");
    await wrapper.get("form").trigger("submit");
    await flushPromises();

    expect(api.request).toHaveBeenCalledWith("/users", expect.objectContaining({ method: "POST" }));
    expect(wrapper.text()).toContain("Invitation sent to person@example.test");
    expect(wrapper.find('[type="password"]').exists()).toBe(false);
  });

  it("shows an edit conflict after optimistic update fails", async () => {
    const api = clientWith(
      Response.json(detail),
      Response.json({ code: "conflict", message: "The user changed." }, { status: 409 }),
    );
    const wrapper = mount(AdminUserFormView, { props: { client: api.client, mode: "edit", userID: "user-1" } });
    await flushPromises();
    await wrapper.get("#display-name").setValue("Changed");
    await wrapper.get("form").trigger("submit");
    await flushPromises();

    expect(wrapper.get('[role="alert"]').text()).toContain("The user changed.");
    expect(api.request).toHaveBeenCalledWith("/users/user-1", expect.objectContaining({ method: "PATCH" }));
  });

  it("sends an admin password reset and reports a conflict safely", async () => {
    const api = clientWith(
      Response.json(detail),
      Response.json({ code: "conflict", message: "Reset unavailable." }, { status: 409 }),
    );
    const wrapper = mount(AdminUserPasswordResetView, { props: { client: api.client, userID: "user-1" } });
    await flushPromises();
    await wrapper.get("button[type=submit]").trigger("click");
    await flushPromises();

    expect(api.request).toHaveBeenCalledWith("/users/user-1/password/reset", expect.objectContaining({ method: "POST" }));
    expect(wrapper.get('[role="alert"]').text()).toContain("Reset unavailable.");
  });
});
