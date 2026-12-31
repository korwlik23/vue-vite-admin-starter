/** Only paths of this app, so a crafted link cannot send someone elsewhere after signing in. */
export function safeReturnPath(value: string): string {
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\") || value.length > 2_048) {
    return "/";
  }
  return value;
}
