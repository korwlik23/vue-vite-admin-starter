/** Badge colour for a user or membership status: active reads as fine, disabled stands out. */
export function accessStatusVariant(status: string): "success" | "danger" | "neutral" {
  if (status === "active") return "success";
  if (status === "disabled") return "danger";
  return "neutral";
}
