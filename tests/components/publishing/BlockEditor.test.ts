import { flushPromises, mount } from "@vue/test-utils";
import { describe, expect, it, vi } from "vitest";
import { defineComponent, h, ref } from "vue";

import type { PublishingBlock } from "@/modules/publishing/api/content.client";
import BlockEditor from "@/modules/publishing/components/BlockEditor.vue";
import { libraryImagesKey, type LoadLibraryImages } from "@/modules/publishing/image-library";

function mountEditor(initial: PublishingBlock[], images?: LoadLibraryImages) {
  const blocks = ref(initial);
  const wrapper = mount(defineComponent({
    setup: () => () => h(BlockEditor, { modelValue: blocks.value, "onUpdate:modelValue": (value: PublishingBlock[]) => { blocks.value = value; } }),
  }), { global: { provide: { [libraryImagesKey as symbol]: images } } });
  return { wrapper, blocks };
}

describe("BlockEditor", () => {
  it("adds a block and edits it with plain fields", async () => {
    const { wrapper, blocks } = mountEditor([]);
    await wrapper.get("#new-block-type").setValue("callout");
    await wrapper.get("[data-testid=add-block]").trigger("click");
    await wrapper.get("#block-0-heading").setValue("Note");
    await wrapper.get("#block-0-body").setValue("Read this");
    expect(blocks.value).toEqual([{ type: "callout", data: { heading: "Note", body: "Read this" } }]);
  });

  it("saves one step per line and keeps the text while typing", async () => {
    const { wrapper, blocks } = mountEditor([{ type: "steps", data: { steps: ["One"] } }]);
    await wrapper.get("#block-0-steps").setValue("One\n\nTwo\n");
    expect(blocks.value[0]?.data).toEqual({ steps: ["One", "Two"] });
    expect((wrapper.get("#block-0-steps").element as HTMLTextAreaElement).value).toBe("One\n\nTwo\n");
  });

  it("grows a comparison by rows and columns", async () => {
    const { wrapper, blocks } = mountEditor([{ type: "comparison", data: { columns: ["Free"], rows: [{ label: "Users", values: ["1"] }] } }]);
    await wrapper.get("[data-testid=add-column]").trigger("click");
    await wrapper.get("#block-0-column-1").setValue("Pro");
    await wrapper.get("#block-0-cell-0-1").setValue("10");
    await wrapper.get("[data-testid=add-row]").trigger("click");
    await wrapper.get("#block-0-row-1").setValue("Support");
    expect(blocks.value[0]?.data).toEqual({
      columns: ["Free", "Pro"],
      rows: [{ label: "Users", values: ["1", "10"] }, { label: "Support", values: ["", ""] }],
    });
  });

  it("chooses an uploaded image and saves its size", async () => {
    const load = vi.fn().mockResolvedValue({ images: [{ id: "asset-1", name: "hero.png", width: 40, height: 30 }] });
    const { wrapper, blocks } = mountEditor([{ type: "image", data: { asset_id: "", alt: "" } }], load);
    await flushPromises();
    await wrapper.get("#block-0-image").setValue("asset-1");
    await wrapper.get("#block-0-alt").setValue("A shop");
    expect(blocks.value[0]?.data).toEqual({ asset_id: "asset-1", alt: "A shop", width: 40, height: 30 });
  });

  it("keeps an image it cannot find and says when images cannot be loaded", async () => {
    const { wrapper, blocks } = mountEditor([{ type: "image", data: { asset_id: "old", alt: "Old" } }], () => Promise.reject(new Error("down")));
    await flushPromises();
    expect((wrapper.get("#block-0-image").element as HTMLSelectElement).value).toBe("old");
    expect(wrapper.get("[role=alert]").text()).not.toBe("");
    expect(blocks.value[0]?.data).toEqual({ asset_id: "old", alt: "Old" });
  });

  it("falls back to JSON for data the form cannot show, and refuses broken JSON", async () => {
    const { wrapper, blocks } = mountEditor([{ type: "steps", data: { steps: [{ title: "One" }] } }]);
    await wrapper.get("#block-0-json").setValue("{");
    expect(wrapper.get("[role=alert]").text()).toContain("JSON");
    expect(blocks.value[0]?.data).toEqual({ steps: [{ title: "One" }] });
    await wrapper.get("#block-0-json").setValue('{"steps":["One"]}');
    expect(blocks.value[0]?.data).toEqual({ steps: ["One"] });
  });

  it("moves and removes blocks", async () => {
    const { wrapper, blocks } = mountEditor([{ type: "text", data: { text: "A" } }, { type: "text", data: { text: "B" } }]);
    await wrapper.findAll("[data-testid=move-down]")[0]?.trigger("click");
    expect(blocks.value.map((block) => block.data.text)).toEqual(["B", "A"]);
    expect((wrapper.get("#block-0-text").element as HTMLTextAreaElement).value).toBe("B");
    await wrapper.findAll("[data-testid=remove-block]")[0]?.trigger("click");
    expect(blocks.value.map((block) => block.data.text)).toEqual(["A"]);
  });
});
