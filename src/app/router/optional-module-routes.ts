import type { RouteRecordRaw } from "vue-router";

import type { APIClient } from "@/shared/api/client";
import { createAnalyticsRoutes } from "./analytics-routes";
import { createApiKeyRoutes } from "./api-keys-routes";
import { createFeatureFlagRoutes } from "./feature-flags-routes";
import { createImportExportRoutes } from "./import-export-routes";
import { createOIDCRoutes } from "./oidc-routes";
import { createSearchRoutes } from "./search-routes";
import { createWebhookRoutes } from "./webhooks-routes";

/** Screens of modules that are off unless the API lists them in MODULES_ENABLED. */
export function createOptionalModuleRoutes(client: APIClient | undefined): RouteRecordRaw[] {
  return [
    createApiKeyRoutes,
    createFeatureFlagRoutes,
    createWebhookRoutes,
    createSearchRoutes,
    createImportExportRoutes,
    createAnalyticsRoutes,
    createOIDCRoutes,
  ].flatMap((create) => create(client));
}
