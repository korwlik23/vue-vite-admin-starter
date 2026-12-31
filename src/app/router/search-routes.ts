import type { RouteRecordRaw } from "vue-router";

import SearchView from "@/modules/search/views/SearchView.vue";
import type { APIClient } from "@/shared/api/client";

/** Content search; shown only when the optional search module is enabled. */
export function createSearchRoutes(client: APIClient | undefined): RouteRecordRaw[] {
  return [
    {
      path: "search",
      name: "search",
      component: SearchView,
      props: () => ({ client }),
      meta: {
        requiresAuthentication: true,
        requiredModule: "search",
        requiredPermission: "publishing.pages.read.own",
      },
    },
  ];
}
