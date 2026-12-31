import type { RouteRecordRaw } from "vue-router";

import AnalyticsView from "@/modules/analytics/views/AnalyticsView.vue";
import type { APIClient } from "@/shared/api/client";

/** Page view statistics; shown only when the optional analytics module is enabled. */
export function createAnalyticsRoutes(client: APIClient | undefined): RouteRecordRaw[] {
  return [
    {
      path: "analytics",
      name: "analytics",
      component: AnalyticsView,
      props: () => ({ client }),
      meta: {
        requiresAuthentication: true,
        requiredModule: "analytics",
        requiredPermission: "analytics.reports.read.system",
      },
    },
  ];
}
