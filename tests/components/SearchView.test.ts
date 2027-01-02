import { flushPromises, mount, RouterLinkStub } from "@vue/test-utils";
import { afterEach, describe, expect, it, vi } from "vitest";

import SearchView from "@/modules/search/views/SearchView.vue";
import type { APIClient } from "@/shared/api/client";
import { answerConfirm } from "../fixtures/confirm";

const hit = {
  content_id: "c1", translation_id: "t1", kind: "page", status: "draft", path: "/house", title: "รับสร้างบ้าน",
  summary: "<b>ทีมช่าง</b>", updated_at: "2026-12-31T00:00:00Z",
};
const locale = (code: string, name: string, isDefault: boolean) => ({
  id: `l-${code}`, code, name, direction: "ltr", enabled: true, default: isDefault, selectable: true, version: 1,
});
const editor = ["publishing.pages.read.own"];
const manager = [...editor, "search.index.read.system", "search.index.manage.system"];

async function mountView(permissions: string[], search: (path: string) => Response = () => Response.json({ items: [hit], has_more: false })) {
  const request = vi.fn<(path: string, init?: RequestInit) => Promise<Response>>(async (path, init) => {
    if (path === "/authorization/effective-permissions") return Response.json({ account_id: "a1", permissions });
    if (path === "/locales") return Response.json({ items: [locale("en", "English", false), locale("th", "Thai", true)] });
    if (path === "/search/index" && !init?.method) return Response.json({ translations: 8, indexed: 6, last_indexed_at: "2026-12-31T00:00:00Z" });
    if (path === "/search/index/rebuild" && init?.method === "POST") return Response.json({ translations: 8, indexed: 0 }, { status: 202 });
    if (path.startsWith("/search/content?")) return search(path);
    return Response.json({ message: `unexpected ${path}` }, { status: 500 });
  });
  const wrapper = mount(SearchView, {
    props: { client: { request } as unknown as APIClient }, global: { stubs: { RouterLink: RouterLinkStub } },
  });
  await flushPromises();
  const paths = () => request.mock.calls.map(([path]) => path).filter((path) => path.startsWith("/search/"));
  const find = async (text: string) => {
    await wrapper.get('input[type="search"]').setValue(text);
    await wrapper.get("form").trigger("submit");
    await flushPromises();
  };
  return { wrapper, paths, find };
}

afterEach(() => vi.restoreAllMocks());

describe("search", () => {
  it("finds content in the default language and links to the editor", async () => {
    const { wrapper, paths, find } = await mountView(editor);
    await find(" บ้าน ");
    expect(paths()).toEqual([`/search/content?locale=th&q=${encodeURIComponent("บ้าน")}&limit=10&offset=0`]);
    expect(wrapper.getComponent(RouterLinkStub).props("to")).toBe("/publishing/content/c1?locale=th");
    expect(wrapper.text()).toContain("<b>ทีมช่าง</b>");
    expect(wrapper.text()).toContain("Draft");
  });

  it("hides the index from people who may not read it", async () => {
    const { wrapper, paths } = await mountView(editor);
    expect(paths()).toEqual([]);
    expect(wrapper.find('[data-testid="search-index"]').exists()).toBe(false);
  });

  it("needs two characters and says when nothing was found", async () => {
    const { wrapper, find } = await mountView(editor, () => Response.json({ items: [], has_more: false }));
    await wrapper.get('input[type="search"]').setValue("a");
    expect(wrapper.get('button[type="submit"]').attributes("disabled")).toBeDefined();
    await find("nothing");
    expect(wrapper.text()).toContain("Nothing found");
  });

  it("adds the next results", async () => {
    const answer = (path: string) => Response.json({
      items: [{ ...hit, translation_id: path, title: path.endsWith("offset=1") ? "Second" : "First" }], has_more: !path.endsWith("offset=1"),
    });
    const { wrapper, find, paths } = await mountView(editor, answer);
    await find("house");
    await wrapper.get('[data-testid="search-more"]').trigger("click");
    await flushPromises();
    expect(paths().at(-1)).toContain("offset=1");
    expect(wrapper.text()).toContain("First");
    expect(wrapper.text()).toContain("Second");
    expect(wrapper.find('[data-testid="search-more"]').exists()).toBe(false);
  });

  it("shows how complete the index is and rebuilds it after confirmation", async () => {
    const { wrapper, paths } = await mountView(manager);
    const panel = wrapper.get('[data-testid="search-index"]');
    expect(panel.text()).toContain("6 of 8");
    await panel.get('[data-testid="search-rebuild"]').trigger("click");
    await answerConfirm(false);
    expect(paths()).toEqual(["/search/index"]);
    await panel.get('[data-testid="search-rebuild"]').trigger("click");
    await answerConfirm(true);
    await flushPromises();
    expect(paths()).toContain("/search/index/rebuild");
    expect(panel.text()).toContain("0 of 8");
  });
});
