import type { components } from "@/generated/api/schema";
import type { APIClient } from "@/shared/api/client";
import { errorFromResponse } from "@/shared/api/errors";

export type APIKey = components["schemas"]["APIKey"];
export type CreatedAPIKey = components["schemas"]["CreatedAPIKey"];
export type APIKeyCreateRequest = components["schemas"]["APIKeyCreateRequest"];

/** Modules whose permissions a key may never carry; the API refuses them too. */
export const deniedScopeModules: readonly string[] = ["identity", "authorization", "accounts", "api_keys"];

export function grantableScopes(permissions: readonly string[]): string[] {
  return permissions.filter((permission) => !deniedScopeModules.includes(permission.split(".")[0] ?? "")).sort();
}

export async function listAPIKeys(client: APIClient): Promise<APIKey[]> {
  const response = await client.request("/api-keys");
  if (!response.ok) throw await errorFromResponse(response);
  const body: unknown = await response.json();
  if (!isRecord(body) || !Array.isArray(body.items) || !body.items.every(isAPIKey))
    throw new Error("Invalid API key list response");
  return body.items;
}

export async function createAPIKey(client: APIClient, request: APIKeyCreateRequest): Promise<CreatedAPIKey> {
  const response = await client.request("/api-keys", { method: "POST", body: JSON.stringify(request) });
  if (!response.ok) throw await errorFromResponse(response);
  const body: unknown = await response.json();
  if (!isRecord(body) || typeof body.token !== "string" || !isAPIKey(body.key))
    throw new Error("Invalid API key response");
  return { key: body.key, token: body.token };
}

export async function revokeAPIKey(client: APIClient, keyID: string): Promise<APIKey> {
  const response = await client.request(`/api-keys/${encodeURIComponent(keyID)}`, { method: "DELETE" });
  if (!response.ok) throw await errorFromResponse(response);
  const body: unknown = await response.json();
  if (!isAPIKey(body)) throw new Error("Invalid API key response");
  return body;
}

function isAPIKey(value: unknown): value is APIKey {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.name === "string" &&
    typeof value.prefix === "string" &&
    typeof value.created_at === "string" &&
    Array.isArray(value.scopes) &&
    value.scopes.every((scope) => typeof scope === "string")
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
