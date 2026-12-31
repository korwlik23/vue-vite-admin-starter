import type { RouteRecordRaw } from "vue-router";

import WebhooksView from "@/modules/webhooks/views/WebhooksView.vue";
import type { APIClient } from "@/shared/api/client";

/** Webhook management; shown only when the optional webhooks module is enabled. */
export function createWebhookRoutes(client: APIClient | undefined): RouteRecordRaw[] {
  return [
    {
      path: "webhooks",
      name: "webhooks",
      component: WebhooksView,
      props: () => ({ client }),
      meta: {
        requiresAuthentication: true,
        requiredModule: "webhooks",
        requiredPermission: "webhooks.endpoints.read.system",
      },
    },
  ];
}
