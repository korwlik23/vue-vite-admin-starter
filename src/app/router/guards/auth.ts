import { safeReturnPath } from "@/shared/navigation/safe-return-path";

export function requireAuthentication(
  authenticated: boolean,
  returnTo: string,
): true | { name: "login"; query: { returnTo: string } } {
  if (authenticated) {
    return true;
  }
  return {
    name: "login",
    query: { returnTo: safeReturnPath(returnTo) },
  };
}
