import type { RouteRecordRaw } from "vue-router";

import ApiKeysView from "@/modules/api-keys/views/ApiKeysView.vue";
import type { APIClient } from "@/shared/api/client";

/** Self-service API keys; shown only when the optional api_keys module is enabled. */
export function createApiKeyRoutes(client: APIClient | undefined): RouteRecordRaw[] {
  return [
    {
      path: "api-keys",
      name: "api-keys",
      component: ApiKeysView,
      props: () => ({ client }),
      meta: {
        requiresAuthentication: true,
        requiredModule: "api_keys",
        requiredPermission: "api_keys.keys.read.own",
      },
    },
  ];
}
