import { describe, expect, it, vi } from "vitest";

import { adoptRotatedCSRFToken, createCSRFTokenProvider } from "@/shared/api/csrf";

const json = (body: unknown) =>
  new Response(JSON.stringify(body), { status: 200, headers: { "Content-Type": "application/json" } });

describe("CSRF token provider", () => {
  it("uses a token set after login instead of fetching the stale pre-login one", async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(json({ csrf_token: "pre-login" }));
    const csrf = createCSRFTokenProvider("http://127.0.0.1:8080/api/v1", fetcher);

    expect(await csrf.token()).toBe("pre-login");
    csrf.set("rotated");

    expect(await csrf.token()).toBe("rotated");
    expect(fetcher).toHaveBeenCalledOnce();
  });

  it("adopts the token an MFA response returns, or forgets the old one", async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(json({ csrf_token: "fetched" }));
    const csrf = createCSRFTokenProvider("http://127.0.0.1:8080/api/v1", fetcher);
    csrf.set("before-mfa");

    await adoptRotatedCSRFToken(csrf, json({ status: "authenticated", csrf_token: "after-mfa" }));
    expect(await csrf.token()).toBe("after-mfa");

    await adoptRotatedCSRFToken(csrf, new Response(null, { status: 204 }));
    expect(await csrf.token()).toBe("fetched");
  });
});
