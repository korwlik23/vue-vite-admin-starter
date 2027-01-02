import { describe, expect, it } from "vitest";

import { askConfirm, useConfirm } from "@/shared/composables/useConfirm";

const question = { title: "Delete it?", description: "It is gone for good.", confirmLabel: "Delete" };

describe("askConfirm", () => {
  it("waits for the answer", async () => {
    const { open, request, answer } = useConfirm();
    const accepted = askConfirm(question);
    expect(open.value).toBe(true);
    expect(request.value).toMatchObject(question);
    answer(true);
    expect(await accepted).toBe(true);
    expect(open.value).toBe(false);
  });

  it("treats an earlier unanswered question as refused when another is asked", async () => {
    const { answer } = useConfirm();
    const first = askConfirm(question);
    const second = askConfirm({ ...question, title: "Delete the other?" });
    expect(await first).toBe(false);
    answer(true);
    expect(await second).toBe(true);
  });
});
