import { describe, expect, it, vi } from "vitest";

import {
  createAdminUser,
  requestAdminUserPasswordReset,
  updateAdminUser,
  type AdminUserCreateInput,
  type AdminUserUpdateInput,
} from "@/modules/identity/api/admin-users.client";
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
  email_verified: false,
  memberships: [],
};

function apiClient(response: Response) {
  const request = vi.fn().mockResolvedValue(response);
  return { client: { request } as unknown as APIClient, request };
}

describe("admin user lifecycle adapter", () => {
  it("creates an invitation without sending or returning a password", async () => {
    const { client, request } = apiClient(Response.json(detail, { status: 201 }));
    const input: AdminUserCreateInput = {
      email: "person@example.test", display_name: "Person", timezone: "UTC", preferred_locale: "en",
    };

    await expect(createAdminUser(client, input)).resolves.toEqual(detail);
    expect(request).toHaveBeenCalledWith("/users", { method: "POST", body: JSON.stringify(input) });
    expect(request.mock.calls[0]?.[1]?.body).not.toContain("password");
  });

  it("updates profile and status with both optimistic versions", async () => {
    const { client, request } = apiClient(Response.json(detail));
    const input: AdminUserUpdateInput = {
      status: "disabled", expected_version: 3, expected_profile_version: 2,
      display_name: "Changed", timezone: "UTC", preferred_locale: "en",
    };

    await updateAdminUser(client, "user/1", input);
    expect(request).toHaveBeenCalledWith("/users/user%2F1", { method: "PATCH", body: JSON.stringify(input) });
  });

  it("resets password and rejects a conflict response", async () => {
    const accepted = apiClient(Response.json({ status: "accepted" }, { status: 202 }));
    await expect(requestAdminUserPasswordReset(accepted.client, "user-1")).resolves.toEqual({ status: "accepted" });
    expect(accepted.request).toHaveBeenCalledWith("/users/user-1/password/reset", { method: "POST" });

    const conflict = apiClient(Response.json({ code: "conflict", message: "Conflict" }, { status: 409 }));
    await expect(requestAdminUserPasswordReset(conflict.client, "user-1")).rejects.toMatchObject({ status: 409 });
  });
});
