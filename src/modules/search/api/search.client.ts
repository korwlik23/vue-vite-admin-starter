import type { components } from "@/generated/api/schema";
import type { APIClient } from "@/shared/api/client";
import { errorFromResponse } from "@/shared/api/errors";

export type SearchHit = components["schemas"]["ContentSearchHit"];
export type SearchPage = components["schemas"]["ContentSearchResponse"];
export type SearchIndexStatus = components["schemas"]["SearchIndexStatus"];

export const searchPageSize = 10;

export async function searchContent(client: APIClient, locale: string, text: string, offset: number): Promise<SearchPage> {
  const query = `locale=${encodeURIComponent(locale)}&q=${encodeURIComponent(text)}&limit=${searchPageSize}&offset=${offset}`;
  const body = await read(await client.request(`/search/content?${query}`));
  if (!isRecord(body) || !Array.isArray(body.items) || !body.items.every(isHit) || typeof body.has_more !== "boolean")
    throw new Error("Invalid search response");
  return { items: body.items, has_more: body.has_more };
}

export async function getSearchIndex(client: APIClient): Promise<SearchIndexStatus> {
  return status(await read(await client.request("/search/index")));
}

export async function rebuildSearchIndex(client: APIClient): Promise<SearchIndexStatus> {
  return status(await read(await client.request("/search/index/rebuild", { method: "POST" })));
}

async function read(response: Response): Promise<unknown> {
  if (!response.ok) throw await errorFromResponse(response);
  return response.json();
}

function status(body: unknown): SearchIndexStatus {
  if (!isRecord(body) || typeof body.translations !== "number" || typeof body.indexed !== "number")
    throw new Error("Invalid search index response");
  return {
    translations: body.translations,
    indexed: body.indexed,
    ...(typeof body.last_indexed_at === "string" ? { last_indexed_at: body.last_indexed_at } : {}),
  };
}

function isHit(value: unknown): value is SearchHit {
  return (
    isRecord(value) &&
    ["content_id", "translation_id", "kind", "status", "path", "title", "summary"].every((key) => typeof value[key] === "string")
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
