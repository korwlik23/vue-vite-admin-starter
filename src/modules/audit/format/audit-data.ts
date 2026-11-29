/**
 * The API already strips sensitive fields from audit data. This is a second guard at the screen,
 * so a field the API forgot to strip still never reaches the page.
 */
const sensitiveFragments = ["secret", "token", "password", "email", "phone", "cookie", "authorization"];

export function redactAuditData(value: Record<string, unknown>): Record<string, unknown> {
  const output: Record<string, unknown> = {};
  for (const [key, entry] of Object.entries(value)) {
    const normalized = key.toLowerCase();
    if (sensitiveFragments.some((fragment) => normalized.includes(fragment))) continue;
    if (isRecord(entry)) output[key] = redactAuditData(entry);
    else if (Array.isArray(entry)) output[key] = entry.map((item) => isRecord(item) ? redactAuditData(item) : item);
    else output[key] = entry;
  }
  return output;
}

/** Top-level fields as label/value pairs; nested values are shown as compact JSON. */
export function auditDataRows(value: Record<string, unknown>): Array<[string, string]> {
  return Object.entries(redactAuditData(value)).map(([key, entry]) => [
    key,
    typeof entry === "string" ? entry : JSON.stringify(entry),
  ]);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
