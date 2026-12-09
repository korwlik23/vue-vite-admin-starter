import { errorFromResponse } from "@/shared/api/errors";

export interface CSRFTokenSource {
  token(): Promise<string>;
  clear?(): void;
}

export interface APIClientOptions {
  baseUrl: string;
  fetcher?: typeof fetch;
  csrf: CSRFTokenSource;
  requestID?: () => string;
}

export interface APIClient {
  request(path: string, init?: RequestInit): Promise<Response>;
}

const safeMethods = new Set(["GET", "HEAD", "OPTIONS"]);

export function createAPIClient(options: APIClientOptions): APIClient {
  const baseUrl = normalizeBaseURL(options.baseUrl);
  const fetcher = options.fetcher ?? globalThis.fetch;
  const requestID = options.requestID ?? (() => crypto.randomUUID());
  if (typeof fetcher !== "function" || options.csrf === undefined) {
    throw new Error("Invalid API client configuration");
  }

  return {
    async request(path: string, init: RequestInit = {}): Promise<Response> {
      if (!path.startsWith("/") || path.startsWith("//")) {
        throw new Error("API path must be root-relative");
      }
      const method = (init.method ?? "GET").toUpperCase();
      const headers = new Headers(init.headers);
      headers.set("Accept", "application/json");
      headers.set("X-Request-ID", requestID());
      if (init.body !== undefined && !headers.has("Content-Type")) {
        headers.set("Content-Type", "application/json");
      }
      const send = () =>
        fetcher(`${baseUrl}${path}`, {
          ...init,
          method,
          headers,
          credentials: "include",
        });
      if (safeMethods.has(method)) {
        return send();
      }
      headers.set("X-CSRF-Token", await options.csrf.token());
      const response = await send();
      if (options.csrf.clear === undefined || !(await isCSRFRejection(response))) {
        return response;
      }
      // Another tab (or a reload) may have replaced this session's token.
      // Fetch the current one and try once more.
      options.csrf.clear();
      headers.set("X-CSRF-Token", await options.csrf.token());
      return send();
    },
  };
}

async function isCSRFRejection(response: Response): Promise<boolean> {
  if (response.status !== 403) {
    return false;
  }
  return (await errorFromResponse(response.clone())).code === "csrf_invalid";
}

function normalizeBaseURL(value: string): string {
  const parsed = new URL(value);
  if (
    (parsed.protocol !== "https:" &&
      !(
        parsed.protocol === "http:" &&
        (parsed.hostname === "127.0.0.1" || parsed.hostname === "localhost")
      )) ||
    parsed.username !== "" ||
    parsed.password !== "" ||
    parsed.search !== "" ||
    parsed.hash !== ""
  ) {
    throw new Error("Invalid API base URL");
  }
  return parsed.href.replace(/\/+$/, "");
}
