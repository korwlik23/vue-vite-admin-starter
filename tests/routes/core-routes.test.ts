import { createMemoryHistory, createRouter } from "vue-router";
import { describe, expect, it, vi } from "vitest";

import { createCoreRoutes } from "@/app/router/core-routes";
import type { APIClient } from "@/shared/api/client";

describe("U14A", () => {
  it("wires public, forbidden, missing, and authenticated shell routes", () => {
    const routes = createCoreRoutes({
      login: {
        authenticated: false,
        submit: vi.fn(),
      },
      mfa: {
        pending: false,
        methods: [],
        refreshCSRF: vi.fn(),
        submit: vi.fn(),
      },
      foundation: {
        state: "loading",
        retry: vi.fn(),
      },
    });
    const router = createRouter({
      history: createMemoryHistory(),
      routes,
    });

    expect(router.resolve("/login").name).toBe("login");
    expect(router.resolve("/mfa").name).toBe("mfa");
    expect(router.resolve("/403").name).toBe("forbidden");
    expect(router.resolve("/missing").name).toBe("not-found");
    expect(router.resolve("/").name).toBe("foundation");
    expect(routes.some((route) => route.path.includes(":locale"))).toBe(false);
  });

  it("adds the permission-protected role administration route when authorization is active", () => {
    const client = { request: vi.fn() } as unknown as APIClient;
    const routes = createCoreRoutes({
      login: { authenticated: false, submit: vi.fn() },
      mfa: { pending: false, methods: [], refreshCSRF: vi.fn(), submit: vi.fn() },
      foundation: { state: "loading", retry: vi.fn() },
      authorization: { client },
    });
    const router = createRouter({ history: createMemoryHistory(), routes });
    const resolved = router.resolve("/authorization/roles");

    expect(resolved.name).toBe("authorization-roles");
    expect(resolved.meta).toMatchObject({
      requiresAuthentication: true,
      requiredModule: "authorization",
      requiredPermission: "authorization.roles.read.system",
    });
  });

  it("keeps audit and localization screens behind explicit permissions", () => {
    const client = { request: vi.fn() } as unknown as APIClient;
    const routes = createCoreRoutes({
      login: { authenticated: false, submit: vi.fn() },
      mfa: { pending: false, methods: [], refreshCSRF: vi.fn(), submit: vi.fn() },
      foundation: { state: "loading", retry: vi.fn() },
      authorization: { client },
    });
    const router = createRouter({ history: createMemoryHistory(), routes });

    expect(router.resolve("/audit/events").meta).toMatchObject({
      requiredModule: "audit", requiredPermission: "audit.events.read.system",
    });
    expect(router.resolve("/localization/catalog").meta).toMatchObject({
      requiredModule: "localization", requiredPermission: "localization.translations.update.system",
    });
  });

  it("guards each user lifecycle screen with the API permission it calls", () => {
    const client = { request: vi.fn() } as unknown as APIClient;
    const routes = createCoreRoutes({
      login: { authenticated: false, submit: vi.fn() },
      mfa: { pending: false, methods: [], refreshCSRF: vi.fn(), submit: vi.fn() },
      foundation: { state: "loading", retry: vi.fn() },
      authorization: { client },
    });
    const router = createRouter({ history: createMemoryHistory(), routes });
    const shell = routes.find((route) => route.path === "/");
    const propsOf = (name: string, params: Record<string, string>) => {
      const route = shell?.children?.find((child) => child.name === name);
      return (route?.props as (to: { params: Record<string, string> }) => Record<string, unknown>)({ params });
    };

    expect(router.resolve("/users/new").name).toBe("identity-user-create");
    expect(router.resolve("/users/new").meta).toMatchObject({
      requiresAuthentication: true, requiredModule: "identity", requiredPermission: "identity.users.create.system",
    });
    expect(router.resolve("/users/user-1/edit").name).toBe("identity-user-edit");
    expect(router.resolve("/users/user-1/edit").meta).toMatchObject({
      requiredModule: "identity", requiredPermission: "identity.users.update.system",
    });
    expect(router.resolve("/users/user-1/password-reset").name).toBe("identity-user-password-reset");
    expect(router.resolve("/users/user-1/password-reset").meta).toMatchObject({
      requiredModule: "identity", requiredPermission: "identity.users.password_reset.system",
    });
    expect(propsOf("identity-user-create", {})).toEqual({ client, mode: "create" });
    expect(propsOf("identity-user-edit", { userID: "user-1" })).toEqual({ client, mode: "edit", userID: "user-1" });
    expect(propsOf("identity-user-password-reset", { userID: "user-1" })).toEqual({ client, userID: "user-1" });
  });

  it("registers the protected UI component showcase route", () => {
    const client = { request: vi.fn() } as unknown as APIClient;
    const routes = createCoreRoutes({
      login: { authenticated: false, submit: vi.fn() },
      mfa: { pending: false, methods: [], refreshCSRF: vi.fn(), submit: vi.fn() },
      foundation: { state: "loading", retry: vi.fn() },
      authorization: { client },
    });
    const router = createRouter({ history: createMemoryHistory(), routes });
    const resolved = router.resolve("/ui-components");

    expect(resolved.name).toBe("ui-components");
    expect(resolved.meta).toMatchObject({
      requiresAuthentication: true,
      requiredModule: "operations",
      requiredPermission: "operations.foundation.read.system",
    });
  });

  it("passes live navigation and the signed-in identity to the shell, and quick links to the dashboard", () => {
    const navigation = vi.fn(() => [{ id: "foundation", labelKey: "navigation.item.foundation", href: "/", group: "overview", icon: "dashboard" } as const]);
    const signOut = vi.fn().mockResolvedValue(undefined);
    const routes = createCoreRoutes({
      login: { authenticated: false, submit: vi.fn() },
      mfa: { pending: false, methods: [], refreshCSRF: vi.fn(), submit: vi.fn() },
      foundation: { state: "loading", retry: vi.fn() },
      navigation,
      shell: { email: () => "admin@example.test", signOut },
    });
    const shell = routes.find((route) => route.path === "/");
    const foundation = shell?.children?.find((route) => route.name === "foundation");

    expect(typeof shell?.props).toBe("function");
    expect((shell?.props as () => unknown)()).toEqual({ navigationItems: navigation(), email: "admin@example.test", signOut });
    expect((foundation?.props as () => Record<string, unknown>)().navigationItems).toEqual(navigation());
  });
});
