import type { components } from "@/generated/api/schema";
import type { APIClient } from "@/shared/api/client";
import { errorFromResponse } from "@/shared/api/errors";

export type PreviewIssue = components["schemas"]["PreviewIssueResponse"];

/** The token opens one preview once and expires within minutes. Never store or log it. */
export async function issuePublishingPreview(
  client: APIClient,
  contentID: string,
  input: components["schemas"]["PreviewIssueRequest"],
): Promise<PreviewIssue> {
  const response = await client.request(`/publishing/content/${encodeURIComponent(contentID)}/preview`, {
    method: "POST",
    body: JSON.stringify(input),
  });
  if (!response.ok) throw await errorFromResponse(response);
  const body: unknown = await response.json().catch(() => undefined);
  if (typeof body !== "object" || body === null || typeof (body as PreviewIssue).token !== "string" || (body as PreviewIssue).token === "") {
    throw new Error("Invalid publishing preview response");
  }
  return body as PreviewIssue;
}
