import type { components } from "@/generated/api/schema";
import type { APIClient } from "@/shared/api/client";
import { errorFromResponse } from "@/shared/api/errors";

export type FeatureFlag = components["schemas"]["FeatureFlag"];
export type FeatureFlagCreateRequest = components["schemas"]["FeatureFlagCreateRequest"];
export type FeatureFlagUpdateRequest = components["schemas"]["FeatureFlagUpdateRequest"];

export async function listFeatureFlags(client: APIClient): Promise<FeatureFlag[]> {
  const response = await client.request("/feature-flags");
  if (!response.ok) throw await errorFromResponse(response);
  const body: unknown = await response.json();
  if (!isRecord(body) || !Array.isArray(body.items) || !body.items.every(isFeatureFlag))
    throw new Error("Invalid feature flag list response");
  return body.items;
}

export async function createFeatureFlag(client: APIClient, request: FeatureFlagCreateRequest): Promise<FeatureFlag> {
  return write(client, "/feature-flags", "POST", request);
}

export async function updateFeatureFlag(client: APIClient, key: string, request: FeatureFlagUpdateRequest): Promise<FeatureFlag> {
  return write(client, `/feature-flags/${encodeURIComponent(key)}`, "PUT", request);
}

export async function deleteFeatureFlag(client: APIClient, key: string): Promise<true> {
  const response = await client.request(`/feature-flags/${encodeURIComponent(key)}`, { method: "DELETE" });
  if (!response.ok) throw await errorFromResponse(response);
  return true;
}

async function write(client: APIClient, path: string, method: string, request: object): Promise<FeatureFlag> {
  const response = await client.request(path, { method, body: JSON.stringify(request) });
  if (!response.ok) throw await errorFromResponse(response);
  const body: unknown = await response.json();
  if (!isFeatureFlag(body)) throw new Error("Invalid feature flag response");
  return body;
}

function isFeatureFlag(value: unknown): value is FeatureFlag {
  return (
    isRecord(value) &&
    typeof value.key === "string" &&
    typeof value.description === "string" &&
    typeof value.enabled === "boolean" &&
    typeof value.rollout_percentage === "number" &&
    typeof value.public === "boolean" &&
    typeof value.version === "number"
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
