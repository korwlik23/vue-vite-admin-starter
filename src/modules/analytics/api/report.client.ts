import type { components } from "@/generated/api/schema";
import type { APIClient } from "@/shared/api/client";
import { errorFromResponse } from "@/shared/api/errors";

export type AnalyticsReport = components["schemas"]["AnalyticsReport"];
export type AnalyticsDay = components["schemas"]["AnalyticsDay"];
export type AnalyticsPage = components["schemas"]["AnalyticsPage"];

export async function getAnalyticsReport(client: APIClient, days: number): Promise<AnalyticsReport> {
  const response = await client.request(`/analytics/report?days=${days}`);
  if (!response.ok) throw await errorFromResponse(response);
  const body: unknown = await response.json();
  if (!isReport(body)) throw new Error("Invalid analytics report response");
  return body;
}

function isReport(value: unknown): value is AnalyticsReport {
  return isRecord(value) && typeof value.from === "string" && typeof value.to === "string" && typeof value.total === "number" &&
    Array.isArray(value.days) && value.days.every((day) => isRecord(day) && typeof day.date === "string" && typeof day.views === "number") &&
    Array.isArray(value.pages) && value.pages.every((page) =>
      isRecord(page) && typeof page.locale === "string" && typeof page.path === "string" && typeof page.views === "number");
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
