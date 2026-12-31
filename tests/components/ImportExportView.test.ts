import { flushPromises, mount } from "@vue/test-utils";
import { afterEach, describe, expect, it, vi } from "vitest";

import ImportExportView from "@/modules/import-export/views/ImportExportView.vue";
import type { APIClient } from "@/shared/api/client";

const transfer = (status: string, totals: Record<string, number> = {}) => ({
  id: "t1", status, overwrite: false, checksum: "a", failure: "", totals,
  created_at: "2027-01-01T00:00:00Z", updated_at: "2027-01-01T00:00:00Z", expires_at: "2027-01-02T00:00:00Z",
});
const report = [
  { section: "content", key: "about (en)", outcome: "conflict", note: "goes_offline" },
  { section: "menus", key: "primary (en)", outcome: "create" },
  { section: "settings", key: "site.theme", outcome: "unchanged" },
];
const reviewed = { ...transfer("reviewed", { conflict: 1, create: 1, unchanged: 1 }), report };
const done = { ...transfer("done", { conflict: 1, create: 1, unchanged: 1 }), report };

async function open(permissions: string[], answers: Record<string, () => Response>) {
  const request = vi.fn<(path: string, init?: RequestInit) => Promise<Response>>(async (path, init) => {
    if (path === "/authorization/effective-permissions") return Response.json({ account_id: "a1", permissions });
    return answers[`${init?.method ?? "GET"} ${path}`]?.() ?? Response.json({ message: "unexpected" }, { status: 500 });
  });
  const wrapper = mount(ImportExportView, { props: { client: { request } as unknown as APIClient } });
  await flushPromises();
  return { wrapper, request };
}

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("import and export", () => {
  it("follows an export until it can be downloaded", async () => {
    vi.useFakeTimers();
    let status = "queued";
    const { wrapper } = await open(["import_export.bundles.export.system"], {
      "GET /import-export/exports": () => Response.json({ items: status === "queued" ? [] : [transfer(status)] }),
      "POST /import-export/exports": () => Response.json(transfer("queued"), { status: 202 }),
    });
    expect(wrapper.find("#import-file").exists()).toBe(false);
    await wrapper.get("button").trigger("click");
    await flushPromises();
    expect(wrapper.text()).toContain("Waiting to start");
    expect(wrapper.text()).not.toContain("Download");
    status = "done";
    await vi.advanceTimersByTimeAsync(2000);
    await flushPromises();
    expect(wrapper.findAll("button").map((button) => button.text())).toContain("Download");
    wrapper.unmount();
  });

  it("shows what changes first and keeps existing entries unless told otherwise", async () => {
    vi.useFakeTimers();
    const { wrapper, request } = await open(["import_export.bundles.export.system", "import_export.bundles.import.system"], {
      "GET /import-export/exports": () => Response.json({ items: [] }),
      "POST /import-export/imports": () => Response.json(reviewed, { status: 201 }),
      "POST /import-export/imports/t1/confirm": () => Response.json({ ...reviewed, status: "queued" }, { status: 202 }),
      "GET /import-export/imports/t1": () => Response.json(done),
    });
    const input = wrapper.get<HTMLInputElement>("#import-file");
    Object.defineProperty(input.element, "files", { value: [{ text: async () => "{\"file\":1}" }], configurable: true });
    Object.defineProperty(input.element, "value", { value: "", writable: true });
    await input.trigger("change");
    await flushPromises();

    expect(request).toHaveBeenCalledWith("/import-export/imports", { method: "POST", body: "{\"file\":1}" });
    expect(wrapper.text()).toContain("Nothing is saved yet");
    expect(wrapper.text()).toContain("Exists with other values — it is published now");
    expect(wrapper.text()).not.toContain("site.theme");
    expect(wrapper.get<HTMLInputElement>('input[value="skip"]').element.checked).toBe(true);

    await wrapper.get("form").trigger("submit");
    await flushPromises();
    expect(request).toHaveBeenCalledWith("/import-export/imports/t1/confirm", { method: "POST", body: JSON.stringify({ overwrite: false }) });
    await vi.advanceTimersByTimeAsync(2000);
    await flushPromises();
    expect(wrapper.text()).toContain("Import finished");
    expect(wrapper.text()).toContain("Kept as it was");
    expect(wrapper.find("form").exists()).toBe(false);
    wrapper.unmount();
  });
});
