import type { components } from "@/generated/api/schema";
import type { APIClient } from "@/shared/api/client";
import { errorFromResponse } from "@/shared/api/errors";

export type Transfer = components["schemas"]["Transfer"];
export type ImportTransfer = components["schemas"]["ImportTransfer"];
export type ReportItem = components["schemas"]["TransferReportItem"];

const root = "/import-export";

export async function listExports(client: APIClient): Promise<Transfer[]> {
  const body = await read(await client.request(`${root}/exports`));
  if (!isRecord(body) || !Array.isArray(body.items) || !body.items.every(isTransfer)) throw new Error("Invalid export list response");
  return body.items;
}

export async function startExport(client: APIClient): Promise<Transfer> {
  const body = await read(await client.request(`${root}/exports`, { method: "POST" }));
  if (!isTransfer(body)) throw new Error("Invalid export response");
  return body;
}

export async function downloadExport(client: APIClient, id: string): Promise<globalThis.Blob> {
  const response = await client.request(`${root}/exports/${encodeURIComponent(id)}/bundle`);
  if (!response.ok) throw await errorFromResponse(response);
  return response.blob();
}

/** Sends the file as it is: the server checks its format and checksum. */
export async function reviewImport(client: APIClient, bundle: string): Promise<ImportTransfer> {
  return toImport(await client.request(`${root}/imports`, { method: "POST", body: bundle }));
}

export async function getImport(client: APIClient, id: string): Promise<ImportTransfer> {
  return toImport(await client.request(`${root}/imports/${encodeURIComponent(id)}`));
}

export async function confirmImport(client: APIClient, id: string, overwrite: boolean): Promise<ImportTransfer> {
  return toImport(await client.request(`${root}/imports/${encodeURIComponent(id)}/confirm`, { method: "POST", body: JSON.stringify({ overwrite }) }));
}

export function isWorking(transfer: Pick<Transfer, "status">): boolean {
  return transfer.status === "queued" || transfer.status === "running";
}

async function toImport(response: Response): Promise<ImportTransfer> {
  const body = await read(response);
  if (!isTransfer(body) || !("report" in body) || !Array.isArray(body.report) || !body.report.every(isReportItem))
    throw new Error("Invalid import response");
  return body as ImportTransfer;
}

async function read(response: Response): Promise<unknown> {
  if (!response.ok) throw await errorFromResponse(response);
  return response.json();
}

function isTransfer(value: unknown): value is Transfer {
  return isRecord(value) && typeof value.id === "string" && typeof value.status === "string" &&
    typeof value.failure === "string" && isRecord(value.totals) && typeof value.created_at === "string";
}

function isReportItem(value: unknown): value is ReportItem {
  return isRecord(value) && typeof value.section === "string" && typeof value.key === "string" && typeof value.outcome === "string";
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
