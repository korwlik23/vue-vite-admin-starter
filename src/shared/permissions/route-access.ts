import { inject, type InjectionKey } from "vue";

/** Answers "would the router let this person open that path?" so screens can hide links that lead to 403/404. */
export interface RouteAccess {
  canOpen(path: string): boolean;
}

export const routeAccessKey: InjectionKey<RouteAccess> = Symbol("route-access");

// Without a provider (isolated component tests) every link shows; the router guard still has the final word.
const openAccess: RouteAccess = { canOpen: () => true };

export function useRouteAccess(): RouteAccess {
  return inject(routeAccessKey, openAccess);
}
