import { safeReturnPath } from "@/shared/navigation/safe-return-path";

const key = "admin.sign-in.return-to";

/** Remembers, for this tab only, where to go once the provider sends the person back. */
export function rememberReturnPath(path: string): void {
  try {
    globalThis.sessionStorage.setItem(key, safeReturnPath(path));
  } catch {
    // Storage can be blocked; the person then lands on the dashboard.
  }
}

export function takeReturnPath(): string {
  try {
    const path = globalThis.sessionStorage.getItem(key) ?? "/";
    globalThis.sessionStorage.removeItem(key);
    return safeReturnPath(path);
  } catch {
    return "/";
  }
}
