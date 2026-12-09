import { describe, expect, it, vi } from "vitest";

import { createAPIClient } from "@/shared/api/client";

describe("U3", () => {
  it("uses cookie credentials, request IDs, and CSRF for mutations", async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(null, { status: 204 }),
    );
    const csrf = { token: vi.fn().mockResolvedValue("csrf-value") };
    const setItem = vi.spyOn(Storage.prototype, "setItem");
    const client = createAPIClient({
      baseUrl: "https://api.tewarach-dev.me/api/v1",
      fetcher,
      csrf,
      requestID: () => "request-id",
    });

    await client.request("/locales/preferences", {
      method: "PUT",
      body: JSON.stringify({
        all_languages: true,
        locale_ids: [],
        expected_version: 0,
      }),
    });

    expect(fetcher).toHaveBeenCalledOnce();
    const [url, init] = fetcher.mock.calls[0]!;
    expect(url).toBe(
      "https://api.tewarach-dev.me/api/v1/locales/preferences",
    );
    expect(init?.credentials).toBe("include");
    expect(new Headers(init?.headers).get("X-CSRF-Token")).toBe("csrf-value");
    expect(new Headers(init?.headers).get("X-Request-ID")).toBe("request-id");
    expect(setItem).not.toHaveBeenCalled();
  });

  it("does not request CSRF for safe reads", async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(
      new Response("{}", { status: 200 }),
    );
    const csrf = { token: vi.fn().mockResolvedValue("unused") };
    const client = createAPIClient({
      baseUrl: "https://api.tewarach-dev.me/api/v1",
      fetcher,
      csrf,
      requestID: () => "request-id",
    });

    await client.request("/locales");

    expect(csrf.token).not.toHaveBeenCalled();
  });
});

describe("CSRF recovery", () => {
  const csrfRejected = () =>
    new Response(JSON.stringify({ error: { code: "csrf_invalid", message: "The CSRF token is missing or invalid.", fields: {}, request_id: "r" } }), {
      status: 403,
      headers: { "Content-Type": "application/json" },
    });

  it("refetches the token and retries a mutation once after csrf_invalid", async () => {
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(csrfRejected())
      .mockResolvedValueOnce(new Response(null, { status: 204 }));
    const token = vi.fn().mockResolvedValueOnce("stale").mockResolvedValueOnce("fresh");
    const clear = vi.fn();
    const client = createAPIClient({ baseUrl: "http://127.0.0.1:8080/api/v1", fetcher, csrf: { token, clear } });

    const response = await client.request("/auth/logout", { method: "POST" });

    expect(response.status).toBe(204);
    expect(clear).toHaveBeenCalledOnce();
    expect(fetcher).toHaveBeenCalledTimes(2);
    expect(new Headers(fetcher.mock.calls[1]![1]?.headers).get("X-CSRF-Token")).toBe("fresh");
  });

  it("does not retry other 403 responses or retry more than once", async () => {
    const forbidden = new Response(JSON.stringify({ error: { code: "forbidden", message: "No.", fields: {}, request_id: "r" } }), {
      status: 403,
      headers: { "Content-Type": "application/json" },
    });
    const fetcher = vi.fn<typeof fetch>().mockResolvedValueOnce(forbidden);
    const clear = vi.fn();
    const client = createAPIClient({
      baseUrl: "http://127.0.0.1:8080/api/v1",
      fetcher,
      csrf: { token: vi.fn().mockResolvedValue("t"), clear },
    });
    expect((await client.request("/settings/x", { method: "PUT" })).status).toBe(403);
    expect(clear).not.toHaveBeenCalled();

    const twice = vi.fn<typeof fetch>().mockImplementation(async () => csrfRejected());
    const retrying = createAPIClient({
      baseUrl: "http://127.0.0.1:8080/api/v1",
      fetcher: twice,
      csrf: { token: vi.fn().mockResolvedValue("t"), clear },
    });
    expect((await retrying.request("/auth/logout", { method: "POST" })).status).toBe(403);
    expect(twice).toHaveBeenCalledTimes(2);
  });
});
