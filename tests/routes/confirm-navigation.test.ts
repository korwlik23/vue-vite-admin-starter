import { describe, expect, it, vi } from "vitest";

import { createAppRouter } from "@/app/router";
import { askConfirm, useConfirm } from "@/shared/composables/useConfirm";

describe("a question while the page changes", () => {
  it("is closed as refused once another page opens", async () => {
    const router = createAppRouter({
      login: { authenticated: false, submit: vi.fn() },
      mfa: { pending: false, methods: [], refreshCSRF: vi.fn(), submit: vi.fn() },
      foundation: { state: "loading", retry: vi.fn() },
    });
    await router.push("/login");
    const accepted = askConfirm({ title: "Delete?", description: "Gone.", confirmLabel: "Delete" });
    await router.push("/403");
    expect(useConfirm().open.value).toBe(false);
    expect(await accepted).toBe(false);
  });
});
