import type { RouteRecordRaw } from "vue-router";

import LinkedIdentitiesView from "@/modules/oidc/views/LinkedIdentitiesView.vue";
import type { APIClient } from "@/shared/api/client";

/** Provider identities of a user; shown only when the optional oidc module is enabled. */
export function createOIDCRoutes(client: APIClient | undefined): RouteRecordRaw[] {
  return [
    {
      path: "users/:userID/providers",
      name: "oidc-identities",
      component: LinkedIdentitiesView,
      props: (to) => ({ client, userID: String(to.params.userID) }),
      meta: {
        requiresAuthentication: true,
        requiredModule: "oidc",
        requiredPermission: "oidc.identities.read.system",
      },
    },
  ];
}
