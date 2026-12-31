import { describe, expect, it } from "vitest";

import { publishingBlockTypes } from "@/modules/publishing/block-data";
import { comparisonOf, emptyBlock, fitsForm, withField } from "@/modules/publishing/block-fields";

describe("block fields", () => {
  it("offers a form for every new block", () => {
    for (const type of publishingBlockTypes) expect(fitsForm(emptyBlock(type)), type).toBe(true);
  });

  it("leaves data that a form cannot show to the JSON editor", () => {
    expect(fitsForm({ type: "text", data: { text: "Hi", extra: true } })).toBe(false);
    expect(fitsForm({ type: "steps", data: { steps: [{ title: "One" }] } })).toBe(false);
    expect(fitsForm({ type: "steps", data: { steps: ["One\nTwo"] } })).toBe(false);
    expect(fitsForm({ type: "comparison", data: { rows: [["a", "b"]] } })).toBe(false);
    expect(comparisonOf({ columns: ["Free"], rows: [{ label: "Users", values: ["1", "2"] }] })).toBeUndefined();
    expect(fitsForm({ type: "image", data: { asset_id: "a", alt: "A", src: "/x" } })).toBe(false);
  });

  it("leaves out optional texts that are empty", () => {
    expect(withField({ answer: "Yes", question: "Really?" }, "question", "", false)).toEqual({ answer: "Yes" });
    expect(withField({ heading: "x" }, "heading", "", true)).toEqual({ heading: "" });
  });
});
