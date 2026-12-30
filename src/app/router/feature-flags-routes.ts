import type { RouteRecordRaw } from "vue-router";

import FeatureFlagsView from "@/modules/feature-flags/views/FeatureFlagsView.vue";
import type { APIClient } from "@/shared/api/client";

/** Feature flag management; shown only when the optional feature_flags module is enabled. */
export function createFeatureFlagRoutes(client: APIClient | undefined): RouteRecordRaw[] {
  return [
    {
      path: "feature-flags",
      name: "feature-flags",
      component: FeatureFlagsView,
      props: () => ({ client }),
      meta: {
        requiresAuthentication: true,
        requiredModule: "feature_flags",
        requiredPermission: "feature_flags.flags.read.system",
      },
    },
  ];
}
