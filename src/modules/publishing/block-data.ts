import type { PublishingBlock } from "@/modules/publishing/api/content.client";

export const publishingBlockTypes: readonly PublishingBlock["type"][] = ["text", "image", "callout", "answer", "steps", "comparison"];

/** Block data typed as JSON. Only a plain object is a block; arrays, strings and invalid JSON are refused. */
export function parseBlockData(raw: string): Record<string, unknown> | undefined {
  try {
    const parsed: unknown = JSON.parse(raw);
    return typeof parsed === "object" && parsed !== null && !Array.isArray(parsed)
      ? parsed as Record<string, unknown>
      : undefined;
  } catch {
    return undefined;
  }
}
