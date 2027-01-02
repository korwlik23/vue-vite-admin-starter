import { flushPromises, mount } from "@vue/test-utils";
import { describe, expect, it, vi } from "vitest";

import MembershipsView from "@/modules/accounts/views/MembershipsView.vue";
import RoleAdministrationView from "@/modules/authorization/views/RoleAdministrationView.vue";
import { updateMyProfile } from "@/modules/identity/api/profile.client";
import type { APIClient } from "@/shared/api/client";
import { answerConfirm } from "../fixtures/confirm";

const at = "2026-08-01T00:00:00Z";
const role = { id: "role-1", owner_type: "account", account_id: "account-1", name: "Editors", version: 2, created_at: at, updated_at: at };
const outcome = { current_principal: "unchanged", other_principals: "invalidated" };

function bodyOf(init: RequestInit | undefined): Record<string, unknown> {
  return JSON.parse(String(init?.body ?? "{}")) as Record<string, unknown>;
}

describe("people screens", () => {
  it("sends the role's new version on the write after an assignment", async () => {
    const request = vi.fn(async (path: string, init?: RequestInit) => {
      if (path === "/authorization/roles") return Response.json({ items: [role], page: { page: 1, per_page: 25, total_items: 1, total_pages: 1 } });
      if (path === "/authorization/roles/role-1/permissions") return Response.json({ role_id: "role-1", role_version: 2, items: [] });
      if (path.startsWith("/authorization/roles/role-1/assignments") && init?.method === "POST") {
        return Response.json({ assignment_id: "assignment-9", role_id: "role-1", version: 3, affected_principals: 1, session_outcome: outcome }, { status: 201 });
      }
      if (path.startsWith("/authorization/roles/role-1/assignments")) {
        return Response.json({ items: [{ assignment_id: "assignment-9", role_id: "role-1", scope: "account", account_id: "account-1", user_id: "user-2", created_at: at }], page: { page: 1, per_page: 25, total_items: 1, total_pages: 1 } });
      }
      if (path === "/authorization/assignments/assignment-9") {
        return Response.json({ assignment_id: "assignment-9", revoked: true, version: 4, affected_principals: 1, session_outcome: outcome });
      }
      return Response.json({ message: `unexpected ${path}` }, { status: 500 });
    });
    const wrapper = mount(RoleAdministrationView, { props: { client: { request } as unknown as APIClient, accountID: () => "account-1" } });
    await flushPromises();

    expect((wrapper.get("#account-id").element as HTMLInputElement).value).toBe("account-1");
    await wrapper.get("#assignment-user-id").setValue("user-2");
    await wrapper.get('form[aria-label="Assign role"]').trigger("submit");
    await flushPromises();
    await wrapper.get('button[aria-label="Remove role from user-2"]').trigger("click");
    await answerConfirm(true);
    await flushPromises();

    const revoke = request.mock.calls.find(([path]) => path === "/authorization/assignments/assignment-9");
    expect(bodyOf(revoke?.[1])).toEqual({ expected_version: 3 });
    expect(wrapper.text()).toContain("Role removed");
  });

  it("lists the signed-in account's members without asking for its ID", async () => {
    const request = vi.fn(async () => Response.json({
      items: [{ id: "m-1", account_id: "account-1", account_slug: "baan", user_id: "user-1", user_email: "noi@example.test", status: "active", authorization_version: 1, created_at: at, updated_at: at }],
      page: { page: 1, per_page: 50, total_items: 1, total_pages: 1 },
    }));
    const wrapper = mount(MembershipsView, { props: { client: { request } as unknown as APIClient, accountID: () => "account-1" } });
    await flushPromises();

    expect(request).toHaveBeenCalledWith("/accounts/account-1/memberships?per_page=50");
    expect(wrapper.text()).toContain("noi@example.test");
  });

  it("updates the profile with the editable fields only", async () => {
    const profile = { user_id: "user-1", display_name: "Noi", timezone: "Asia/Bangkok", preferred_locale: "th", version: 4, created_at: at, updated_at: at };
    const request = vi.fn<(path: string, init?: RequestInit) => Promise<Response>>(async () => Response.json({ ...profile, version: 5 }));
    await updateMyProfile({ request } as unknown as APIClient, profile, 4);

    expect(bodyOf(request.mock.calls[0]?.[1])).toEqual({
      display_name: "Noi", timezone: "Asia/Bangkok", preferred_locale: "th", expected_version: 4,
    });
  });
});
