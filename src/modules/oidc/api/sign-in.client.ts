import type { components } from "@/generated/api/schema";
import { readLoginResult } from "@/modules/identity/api/auth.client";
import type { LoginResult } from "@/modules/identity/types";
import type { APIClient } from "@/shared/api/client";
import { errorFromResponse } from "@/shared/api/errors";

export type OIDCProvider = components["schemas"]["OIDCProvider"];
export type OIDCCallback = components["schemas"]["OIDCCallbackRequest"];

export interface ProviderSignIn {
  /** Empty when the module is off or no provider is configured. */
  providers(): Promise<OIDCProvider[]>;
  /** Resolves to the address of the provider to open. */
  start(providerID: string): Promise<string>;
  complete(providerID: string, callback: OIDCCallback): Promise<LoginResult>;
}

export function createProviderSignIn(client: APIClient): ProviderSignIn {
  const path = (providerID: string, step: string) => `/auth/oidc/${encodeURIComponent(providerID)}/${step}`;
  return {
    async providers() {
      const response = await client.request("/auth/oidc/providers");
      if (response.status === 404) return [];
      if (!response.ok) throw await errorFromResponse(response);
      const body: unknown = await response.json();
      if (!isRecord(body) || !Array.isArray(body.items) || !body.items.every(isProvider)) {
        throw new Error("Invalid provider list response");
      }
      return body.items;
    },
    async start(providerID) {
      const response = await client.request(path(providerID, "start"), { method: "POST" });
      if (!response.ok) throw await errorFromResponse(response);
      const body: unknown = await response.json();
      if (!isRecord(body) || typeof body.authorization_url !== "string" || !isWebAddress(body.authorization_url)) {
        throw new Error("Invalid provider address");
      }
      return body.authorization_url;
    },
    async complete(providerID, callback) {
      const response = await client.request(path(providerID, "callback"), { method: "POST", body: JSON.stringify(callback) });
      return readLoginResult(response);
    },
  };
}

function isWebAddress(value: string): boolean {
  return URL.canParse(value) && ["https:", "http:"].includes(new URL(value).protocol);
}

function isProvider(value: unknown): value is OIDCProvider {
  return isRecord(value) && typeof value.id === "string" && value.id !== "" && typeof value.name === "string";
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
