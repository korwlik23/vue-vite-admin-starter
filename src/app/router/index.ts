import { createRouter, createWebHistory, type Router } from "vue-router";

import {
  createCoreRoutes,
  type CoreRouteDependencies,
} from "@/app/router/core-routes";
import {
  installAccessGuards,
  type RouterAccessState,
} from "@/app/router/guards/access";
import { useConfirm } from "@/shared/composables/useConfirm";

export function createAppRouter(
  dependencies: CoreRouteDependencies,
  access: RouterAccessState = {
    isAuthenticated: () => false,
    isMfaPending: () => false,
    enabledModuleIDs: () => undefined,
    permissions: () => undefined,
  },
): Router {
  const routerReference: { current?: Router } = {};
  const routes = createCoreRoutes({
    ...dependencies,
    login: {
      ...dependencies.login,
      navigate: (path) => requireRouter(routerReference).push(path),
    },
    mfa: {
      ...dependencies.mfa,
      verified: () => requireRouter(routerReference).push({ name: "foundation" }),
    },
  });
  const router = createRouter({
    history: createWebHistory(),
    routes,
    // Links to part of a page stop below the sticky header.
    scrollBehavior: (to) => (to.hash ? { el: to.hash, top: 120 } : { top: 0 }),
  });
  routerReference.current = router;
  installAccessGuards(router, access);
  // A question about one page must not stay open over the next one.
  router.afterEach((_to, _from, failure) => { if (!failure) useConfirm().answer(false); });
  return router;
}

function requireRouter(reference: { current?: Router }): Router {
  if (!reference.current) {
    throw new Error("Router navigation is not initialized");
  }
  return reference.current;
}
