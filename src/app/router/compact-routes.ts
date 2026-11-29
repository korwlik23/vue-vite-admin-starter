import type { RouteRecordRaw } from "vue-router";

import type { CoreRouteDependencies } from "@/app/router/core-routes";
import AccountMenuView from "@/app/views/AccountMenuView.vue";
import NavigationGroupView from "@/app/views/NavigationGroupView.vue";

/**
 * Menu pages behind the phone and tablet tab bar. They only list links;
 * every screen they lead to keeps its own module and permission guard.
 */
export function createCompactMenuRoutes(dependencies: Pick<CoreRouteDependencies, "navigation" | "shell">): RouteRecordRaw[] {
  return [
    {
      path: "m/account",
      name: "account-menu",
      component: AccountMenuView,
      props: () => ({
        items: dependencies.navigation?.() ?? [],
        email: dependencies.shell?.email(),
        signOut: dependencies.shell?.signOut,
      }),
      meta: { requiresAuthentication: true },
    },
    {
      path: "m/:group(overview|content|people|system)",
      name: "navigation-group",
      component: NavigationGroupView,
      props: (route) => ({ group: route.params.group, items: dependencies.navigation?.() ?? [] }),
      meta: { requiresAuthentication: true },
    },
  ];
}
