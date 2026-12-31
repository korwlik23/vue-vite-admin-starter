import type { components } from "@/generated/api/schema";
import type { APIClient } from "@/shared/api/client";
import { errorFromResponse } from "@/shared/api/errors";

export type Webhook = components["schemas"]["Webhook"];
export type WebhookList = components["schemas"]["WebhookListResponse"];
export type WebhookValues = components["schemas"]["WebhookCreateRequest"];
export type WebhookUpdateRequest = components["schemas"]["WebhookUpdateRequest"];
export type WebhookWithSecret = components["schemas"]["WebhookWithSecret"];
export type WebhookDelivery = components["schemas"]["WebhookDelivery"];

export async function listWebhooks(client: APIClient): Promise<WebhookList> {
  const body = await send(client, "/webhooks");
  if (!isRecord(body) || !Array.isArray(body.items) || !body.items.every(isWebhook) || !isStringList(body.event_types))
    throw new Error("Invalid webhook list response");
  return { items: body.items, event_types: body.event_types };
}

export async function createWebhook(client: APIClient, request: WebhookValues): Promise<WebhookWithSecret> {
  return withSecret(await send(client, "/webhooks", "POST", request));
}

export async function updateWebhook(client: APIClient, id: string, request: WebhookUpdateRequest): Promise<Webhook> {
  const body = await send(client, path(id), "PUT", request);
  if (!isWebhook(body)) throw new Error("Invalid webhook response");
  return body;
}

export async function rotateWebhookSecret(client: APIClient, id: string): Promise<WebhookWithSecret> {
  return withSecret(await send(client, `${path(id)}/secret`, "POST"));
}

export async function deleteWebhook(client: APIClient, id: string): Promise<true> {
  const response = await client.request(path(id), { method: "DELETE" });
  if (!response.ok) throw await errorFromResponse(response);
  return true;
}

export async function testWebhook(client: APIClient, id: string): Promise<WebhookDelivery> {
  const body = await send(client, `${path(id)}/test`, "POST");
  if (!isDelivery(body)) throw new Error("Invalid webhook delivery response");
  return body;
}

export async function listWebhookDeliveries(client: APIClient, id: string): Promise<WebhookDelivery[]> {
  const body = await send(client, `${path(id)}/deliveries`);
  if (!isRecord(body) || !Array.isArray(body.items) || !body.items.every(isDelivery))
    throw new Error("Invalid webhook delivery list response");
  return body.items;
}

const path = (id: string): string => `/webhooks/${encodeURIComponent(id)}`;

async function send(client: APIClient, target: string, method?: string, request?: object): Promise<unknown> {
  const response = method
    ? await client.request(target, { method, ...(request ? { body: JSON.stringify(request) } : {}) })
    : await client.request(target);
  if (!response.ok) throw await errorFromResponse(response);
  return response.json();
}

function withSecret(body: unknown): WebhookWithSecret {
  if (!isRecord(body) || !isWebhook(body.webhook) || typeof body.secret !== "string")
    throw new Error("Invalid webhook secret response");
  return { webhook: body.webhook, secret: body.secret };
}

function isWebhook(value: unknown): value is Webhook {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.url === "string" &&
    typeof value.description === "string" &&
    isStringList(value.event_types) &&
    typeof value.enabled === "boolean" &&
    typeof value.version === "number"
  );
}

function isDelivery(value: unknown): value is WebhookDelivery {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.event_type === "string" &&
    (value.state === "pending" || value.state === "succeeded" || value.state === "failed") &&
    typeof value.attempts === "number" &&
    typeof value.created_at === "string"
  );
}

function isStringList(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
