import type { components } from "@/generated/api/schema";
import type { APIClient } from "@/shared/api/client";
import { errorFromResponse } from "@/shared/api/errors";

type RegistrationRequest = components["schemas"]["RegistrationRequest"];

/** Signed-out account flows: sign up, forgotten password, and the links sent by email. */
export interface AccountAccessClient {
  register(input: RegistrationRequest): Promise<void>;
  requestRecovery(email: string): Promise<void>;
  activate(token: string, newPassword: string): Promise<void>;
  /** Resolves to the rotated session's CSRF token. */
  resetPassword(token: string, newPassword: string): Promise<string>;
}

export function createAccountAccessClient(client: APIClient): AccountAccessClient {
  async function post(path: string, body: unknown): Promise<Response> {
    const response = await client.request(path, { method: "POST", body: JSON.stringify(body) });
    if (!response.ok) throw await errorFromResponse(response);
    return response;
  }
  return {
    async register(input) {
      await post("/auth/register", input);
    },
    async requestRecovery(email) {
      await post("/auth/password/recovery", { email });
    },
    async activate(token, newPassword) {
      await post("/auth/activation", { token, new_password: newPassword });
    },
    async resetPassword(token, newPassword) {
      const response = await post("/auth/password/reset", { token, new_password: newPassword });
      const body: unknown = await response.json();
      if (typeof body !== "object" || body === null || !("csrf_token" in body) || typeof body.csrf_token !== "string") {
        throw new Error("Invalid password reset response");
      }
      return body.csrf_token;
    },
  };
}
