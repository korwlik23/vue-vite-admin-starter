import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { matchesAccept } from "@/shared/components/ui/file-accept";
import { paginationRange } from "@/shared/components/ui/pagination-range";
import { sortRows } from "@/shared/components/ui/sort-rows";
import { useToast } from "@/shared/composables/useToast";

describe("paginationRange", () => {
  it("lists every page when there are few", () => {
    expect(paginationRange(2, 5)).toEqual([1, 2, 3, 4, 5]);
  });

  it("keeps the first, last and neighbouring pages and marks the gaps", () => {
    expect(paginationRange(10, 20)).toEqual([1, "gap-start", 9, 10, 11, "gap-end", 20]);
    expect(paginationRange(1, 20)).toEqual([1, 2, 3, 4, 5, "gap-end", 20]);
    expect(paginationRange(20, 20)).toEqual([1, "gap-start", 16, 17, 18, 19, 20]);
  });
});

describe("sortRows", () => {
  const rows = [{ name: "b", size: 10 }, { name: "a", size: 9 }, { name: "c", size: undefined }];

  it("sorts numbers as numbers, puts empty values last both ways and leaves the input alone", () => {
    expect(sortRows(rows, { key: "size", direction: "asc" }).map((row) => row.name)).toEqual(["a", "b", "c"]);
    expect(sortRows(rows, { key: "size", direction: "desc" }).map((row) => row.name)).toEqual(["b", "a", "c"]);
    expect(rows[0]?.name).toBe("b");
  });

  it("returns rows in their given order without a sort", () => {
    expect(sortRows(rows, undefined)).toEqual(rows);
  });
});

describe("matchesAccept", () => {
  const file = { name: "Photo.PNG", type: "image/png" };

  it.each([["", true], ["image/*", true], [".png,.jpg", true], ["image/png", true], [".pdf", false], ["application/pdf", false]])(
    "checks %s",
    (accept, expected) => expect(matchesAccept(file, accept)).toBe(expected),
  );
});

describe("useToast", () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => { useToast().clear(); vi.useRealTimers(); });

  it("removes a notice after its time, and keeps an error until it is dismissed", () => {
    const toast = useToast();
    toast.show({ title: "Saved", variant: "success" });
    const failure = toast.show({ title: "Failed", variant: "danger" });
    expect(toast.toasts.value).toHaveLength(2);

    vi.advanceTimersByTime(6_000);
    expect(toast.toasts.value.map((item) => item.title)).toEqual(["Failed"]);

    toast.dismiss(failure);
    expect(toast.toasts.value).toEqual([]);
  });

  it("does not count down while paused", () => {
    const toast = useToast();
    toast.show({ title: "Saved" });
    toast.pause();
    vi.advanceTimersByTime(20_000);
    expect(toast.toasts.value).toHaveLength(1);
    toast.resume();
    vi.advanceTimersByTime(6_000);
    expect(toast.toasts.value).toHaveLength(0);
  });
});
