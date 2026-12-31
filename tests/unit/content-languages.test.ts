import { describe, expect, it, vi } from "vitest";
import type { RouteLocationNormalizedLoaded } from "vue-router";

import { contentEditAdapter, contentEditorAdapter } from "@/app/router/cms/adapters/content-editor";
import type { APIClient } from "@/shared/api/client";

const english = {
  content_id: "c1", translation_id: "t1", account_id: "a1", locale_id: "l1", kind: "page", content_key: "about",
  content_status: "published", content_version: 2, translation_status: "draft", translation_version: 4,
  slug: "about", path: "/about", title: "About", excerpt: "", blocks: [{ type: "text", data: { text: "Hi" } }],
  seo: { title: "", description: "", canonical_url: "", robots: "" }, geo: { region: "", locality: "" }, aeo: { question: "", answer: "" }, updated_at: "2027-01-01T00:00:00Z",
};
const locale = (code: string, name: string) => ({ id: `l-${code}`, code, name, direction: "ltr", enabled: true, default: code === "en", selectable: true, version: 1 });

function api() {
  const request = vi.fn<(path: string, init?: RequestInit) => Promise<Response>>(async (path, init) => {
    if (path === "/locales") return Response.json({ items: [locale("en", "English"), locale("th", "ไทย")] });
    if (init?.method === "POST" || path.includes("locale=en")) return Response.json(english, { status: init?.method === "POST" ? 201 : 200 });
    return Response.json({ message: "not found" }, { status: 404 });
  });
  return { client: { request } as unknown as APIClient, request };
}
const route = (params: object, query: object) => ({ params, query }) as unknown as RouteLocationNormalizedLoaded;

describe("languages of one content", () => {
  it("tells the editor which languages are missing", async () => {
    const values = await contentEditAdapter(api().client, route({ contentID: "c1" }, { locale: "en" })).load?.();
    expect(values?.languages).toEqual([{ code: "th", name: "ไทย", exists: false }]);
  });

  it("adds a language to the same content, starting from the first text", async () => {
    const { client, request } = api();
    const adapter = contentEditorAdapter(client, route({}, { locale: "th", translate: "c1", from: "en" }));
    const { initial } = (await adapter.load?.()) as { initial: Record<string, unknown> };
    expect(initial).toMatchObject({ kind: "page", content_key: "about", locale: "th", title: "About" });
    expect(initial).not.toHaveProperty("translation_id");
    expect(initial).not.toHaveProperty("expected_version");

    await (adapter.initial.submit as (values: unknown) => Promise<unknown>)(initial);
    const [path, init] = request.mock.calls.at(-1) ?? [];
    expect(path).toBe("/publishing/pages");
    expect(JSON.parse(String(init?.body))).toMatchObject({ content_id: "c1", locale: "th" });
  });
});
