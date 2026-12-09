import type { Router } from "vue-router";

import type { RouteAccess } from "@/shared/permissions/route-access";

import { requireAuthentication } from "./auth";
import { requireModule } from "./module";
import { requirePermission } from "./permission";

export interface RouterAccessState {
  isAuthenticated(): boolean;
  isMfaPending(): boolean;
  enabledModuleIDs(): readonly string[] | undefined;
  permissions(): readonly string[] | undefined;
  /** Signed in, but the account has no role yet (effective permissions were refused). */
  isAwaitingAccess?(): boolean;
}

export function installAccessGuards(
  router: Router,
  access: RouterAccessState,
): void {
  router.beforeEach((to) => {
    if (to.name === "login" && access.isAuthenticated()) {
      return { name: "foundation" };
    }
    if (to.name === "awaiting-access") {
      if (!access.isAuthenticated()) return { name: "login" };
      return access.isAwaitingAccess?.() ? true : { name: "foundation" };
    }
    if (to.name === "mfa") {
      return access.isMfaPending() ? true : { name: "login" };
    }
    if (!to.meta.requiresAuthentication) {
      return true;
    }

    const authenticated = requireAuthentication(access.isAuthenticated(), to.fullPath);
    if (authenticated !== true) return authenticated;
    if (access.isAwaitingAccess?.()) return { name: "awaiting-access" };

    const requiredModule = stringMeta(to.meta.requiredModule);
    if (requiredModule) {
      const moduleAllowed = requireModule(access.enabledModuleIDs(), requiredModule);
      if (moduleAllowed !== true) return moduleAllowed;
    }

    const requiredPermission = stringMeta(to.meta.requiredPermission);
    if (requiredPermission) {
      return requirePermission(access.permissions(), requiredPermission);
    }
    return true;
  });
}

function stringMeta(value: unknown): string | undefined {
  return typeof value === "string" && value !== "" ? value : undefined;
}

/** Same module and permission rules as the guard, for deciding whether to show a link at all. */
export function createRouteAccess(
  router: Router,
  access: Pick<RouterAccessState, "enabledModuleIDs" | "permissions">,
): RouteAccess {
  return {
    canOpen(path) {
      const target = router.resolve(path);
      if (target.matched.length === 0) return false;
      const requiredModule = stringMeta(target.meta.requiredModule);
      if (requiredModule && requireModule(access.enabledModuleIDs(), requiredModule) !== true) return false;
      const requiredPermission = stringMeta(target.meta.requiredPermission);
      return !requiredPermission || requirePermission(access.permissions(), requiredPermission) === true;
    },
  };
}
