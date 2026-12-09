import { describe, expect, it, vi } from "vitest";

import { createAuthClient } from "@/modules/identity/api/auth.client";

describe("U11A", () => {
  it("wraps generated auth contracts behind a typed module adapter", async () => {
    const request = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          status: "mfa_pending",
          challenge_id: "challenge-id",
          csrf_token: "csrf-token",
        }),
        { status: 202, headers: { "Content-Type": "application/json" } },
      ),
    );
    const auth = createAuthClient({ request });

    const result = await auth.login({
      email: "admin@example.com",
      password: "correct horse battery staple",
    });

    expect(request).toHaveBeenCalledWith("/auth/login", {
      method: "POST",
      body: JSON.stringify({
        email: "admin@example.com",
        password: "correct horse battery staple",
      }),
    });
    expect(result.status).toBe("mfa_pending");
  });

  it("treats a 401 on logout as already signed out", async () => {
    const auth = createAuthClient({ request: vi.fn().mockResolvedValue(new Response(null, { status: 401 })) });
    await expect(auth.logout()).resolves.toBeUndefined();

    const failing = createAuthClient({ request: vi.fn().mockResolvedValue(new Response(null, { status: 500 })) });
    await expect(failing.logout()).rejects.toThrow();
  });
});

describe("account access client", () => {
  it("posts each signed-out flow to its contract path and returns the rotated CSRF token", async () => {
    const { createAccountAccessClient } = await import("@/modules/identity/api/account-access.client");
    const request = vi.fn<(path: string, init?: RequestInit) => Promise<Response>>(async (path) =>
      path === "/auth/password/reset"
        ? new Response(JSON.stringify({ status: "password_reset", csrf_token: "fresh" }), { status: 200 })
        : new Response(JSON.stringify({ status: "accepted" }), { status: 202 }),
    );
    const access = createAccountAccessClient({ request });

    await access.register({ email: "a@example.com" });
    await access.requestRecovery("a@example.com");
    await access.activate("t1", "long enough password");
    expect(await access.resetPassword("t2", "long enough password")).toBe("fresh");

    expect(request.mock.calls.map(([path, init]) => [path, JSON.parse(String(init?.body))])).toEqual([
      ["/auth/register", { email: "a@example.com" }],
      ["/auth/password/recovery", { email: "a@example.com" }],
      ["/auth/activation", { token: "t1", new_password: "long enough password" }],
      ["/auth/password/reset", { token: "t2", new_password: "long enough password" }],
    ]);
  });
});
