import type { components } from "@/generated/api/schema";
import type { APIClient } from "@/shared/api/client";
import { errorFromResponse } from "@/shared/api/errors";

export type OIDCIdentity = components["schemas"]["OIDCIdentity"];
export type OIDCLinkRequest = components["schemas"]["OIDCLinkRequest"];

const path = (userID: string) => `/users/${encodeURIComponent(userID)}/oidc-identities`;

export async function listIdentities(client: APIClient, userID: string): Promise<OIDCIdentity[]> {
  const response = await client.request(path(userID));
  if (!response.ok) throw await errorFromResponse(response);
  const body: unknown = await response.json();
  if (!isRecord(body) || !Array.isArray(body.items) || !body.items.every(isIdentity)) {
    throw new Error("Invalid identity list response");
  }
  return body.items;
}

export async function linkIdentity(client: APIClient, userID: string, request: OIDCLinkRequest): Promise<OIDCIdentity> {
  const response = await client.request(path(userID), { method: "POST", body: JSON.stringify(request) });
  if (!response.ok) throw await errorFromResponse(response);
  const body: unknown = await response.json();
  if (!isIdentity(body)) throw new Error("Invalid identity response");
  return body;
}

export async function unlinkIdentity(client: APIClient, userID: string, identityID: string): Promise<void> {
  const response = await client.request(`${path(userID)}/${encodeURIComponent(identityID)}`, { method: "DELETE" });
  if (!response.ok) throw await errorFromResponse(response);
}

function isIdentity(value: unknown): value is OIDCIdentity {
  return isRecord(value) && typeof value.id === "string" && typeof value.provider === "string" &&
    typeof value.subject === "string" && typeof value.created_at === "string";
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
