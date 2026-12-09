export interface CSRFTokenProvider {
  token(): Promise<string>;
  /** Stores a token the API returned after rotating the session (login, MFA). */
  set(token: string): void;
  clear(): void;
}

export function createCSRFTokenProvider(
  baseUrl: string,
  fetcher: typeof fetch = globalThis.fetch,
): CSRFTokenProvider {
  let cached: string | undefined;
  return {
    async token(): Promise<string> {
      if (cached !== undefined) {
        return cached;
      }
      const response = await fetcher(
        `${baseUrl.replace(/\/+$/, "")}/auth/csrf`,
        {
          method: "GET",
          credentials: "include",
          headers: { Accept: "application/json" },
        },
      );
      if (!response.ok) {
        throw new Error("Unable to establish CSRF protection");
      }
      const body: unknown = await response.json();
      if (
        typeof body !== "object" ||
        body === null ||
        !("csrf_token" in body) ||
        typeof body.csrf_token !== "string" ||
        body.csrf_token === ""
      ) {
        throw new Error("Invalid CSRF response");
      }
      cached = body.csrf_token;
      return cached;
    },
    set(token: string): void {
      cached = token === "" ? undefined : token;
    },
    clear(): void {
      cached = undefined;
    },
  };
}

/**
 * Session-rotating endpoints (MFA verify) return the new session's token in
 * their body; keep it, or drop the stale one so the next mutation fetches one.
 */
export async function adoptRotatedCSRFToken(
  csrf: CSRFTokenProvider,
  response: Response,
): Promise<void> {
  const body: unknown = await response.json().catch(() => undefined);
  if (
    typeof body === "object" &&
    body !== null &&
    "csrf_token" in body &&
    typeof body.csrf_token === "string"
  ) {
    csrf.set(body.csrf_token);
  } else {
    csrf.clear();
  }
}
