import { VueQueryPlugin } from "@tanstack/vue-query";
import { createPinia } from "pinia";
import { createApp } from "vue";

import App from "@/App.vue";
import { createModuleRegistry } from "@/app/modules/registry";
import { moduleManifest } from "@/app/modules/manifest";
import { activateModules } from "@/app/modules/activate";
import { createQueryClient } from "@/app/query-client";
import { createAppRouter } from "@/app/router";
import { createRouteAccess } from "@/app/router/guards/access";
import { routeAccessKey } from "@/shared/permissions/route-access";
import {
  loadRuntimeConfig,
  type RuntimeConfig,
} from "@/app/runtime-config";
import { getEffectivePermissions } from "@/modules/authorization/api/permissions.client";
import { createAccountAccessClient } from "@/modules/identity/api/account-access.client";
import { createAuthClient } from "@/modules/identity/api/auth.client";
import { listEnabledModules } from "@/modules/operations/api/modules.client";
import { createAPIClient } from "@/shared/api/client";
import { adoptRotatedCSRFToken, createCSRFTokenProvider } from "@/shared/api/csrf";
import { errorFromResponse, whenForbidden } from "@/shared/api/errors";
import { buildAdminNavigationItems } from "@/app/navigation";
import { createI18n, translate } from "@/i18n/i18n";
import {
  readPreferredLocale,
  savePreferredLocale,
  type AdminLocale,
} from "@/i18n/locale-preference";

interface BootstrapSession {
  state: "authenticated";
}

export interface BootstrapLifecycleDependencies<Config, Client, Session> {
  loadConfig(): Config;
  createClient(config: Config): Client;
  registerPublicRoutes(client: Client): void;
  getSession(client: Client): Promise<Session | undefined>;
  getEnabledModules(client: Client): Promise<string[]>;
  getPermissions(client: Client): Promise<string[]>;
  activateProtectedRoutes(moduleIDs: string[], permissions: string[]): void;
}

export async function runBootstrapLifecycle<Config, Client>(
  dependencies: BootstrapLifecycleDependencies<
    Config,
    Client,
    BootstrapSession
  >,
): Promise<{
  config: Config;
  client: Client;
  session: BootstrapSession | undefined;
  moduleIDs: string[];
  permissions: string[];
}> {
  const config = dependencies.loadConfig();
  const client = dependencies.createClient(config);
  dependencies.registerPublicRoutes(client);
  const session = await dependencies.getSession(client);
  let moduleIDs: string[] = [];
  let permissions: string[] = [];
  if (session?.state === "authenticated") {
    moduleIDs = await dependencies.getEnabledModules(client);
    permissions = await dependencies.getPermissions(client);
    dependencies.activateProtectedRoutes(moduleIDs, permissions);
  }
  return { config, client, session, moduleIDs, permissions };
}

export async function bootstrapAdmin(target = "#app"): Promise<void> {
  const config = loadRuntimeConfig();
  const csrf = createCSRFTokenProvider(config.apiBaseUrl);
  const client = createAPIClient({ baseUrl: config.apiBaseUrl, csrf });
  const auth = createAuthClient(client);
  const session = await auth.currentSession();
  let principalEmail = session?.principal.email;
  const i18n = createI18n({
    locale: readPreferredLocale(globalThis.localStorage, globalThis.navigator?.languages ?? []),
    onChange: (locale) => {
      savePreferredLocale(globalThis.localStorage, locale);
      applyDocumentLocale(locale);
    },
  });
  applyDocumentLocale(i18n.locale.value);
  let enabledModuleIDs: string[] = [];
  let permissions: string[] = [];
  // The account the session resolved to; account-scoped screens (roles, members) start from it.
  let currentAccountID: string | undefined;
  const accessState = {
    authenticated: session !== undefined,
    mfaPending: false,
    awaitingAccess: false,
  };

  async function refreshProtectedCapabilities(): Promise<void> {
    const modules = await listEnabledModules(client).catch(whenForbidden([]));
    enabledModuleIDs = modules.filter((item) => item.enabled).map((item) => item.id);
    const effective = await getEffectivePermissions(client).catch(whenForbidden(undefined));
    accessState.awaitingAccess = effective === undefined;
    permissions = effective?.permissions ?? [];
    currentAccountID = effective?.account_id || undefined;
    activateModules(createModuleRegistry(moduleManifest), enabledModuleIDs);
  }

  if (accessState.authenticated) {
    await refreshProtectedCapabilities();
  }

  const router = createAppRouter({
    login: {
      authenticated: () => accessState.authenticated,
      submit: async (input) => {
        const result = await auth.login(input);
        // Login rotates the session, so the token sent with it is now dead.
        csrf.set(result.csrf_token);
        accessState.mfaPending = result.status === "mfa_pending";
        // Known from the form; the MFA step completes the same principal.
        principalEmail = input.email;
        if (result.status === "authenticated") {
          accessState.authenticated = true;
          await refreshProtectedCapabilities();
        }
        return result;
      },
    },
    mfa: {
      pending: () => accessState.mfaPending,
      methods: ["totp", "recovery_code"],
      refreshCSRF: async () => {
        csrf.clear();
        return csrf.token();
      },
      submit: async (input) => {
        const response = await client.request("/auth/mfa/verify", {
          method: "POST",
          body: JSON.stringify(input),
        });
        if (!response.ok) {
          throw await errorFromResponse(response);
        }
        await adoptRotatedCSRFToken(csrf, response);
        accessState.mfaPending = false;
        accessState.authenticated = true;
        await refreshProtectedCapabilities();
      },
    },
    foundation: {
      state: () => (accessState.authenticated ? "success" : "loading"),
      enabledModules: () => enabledModuleIDs,
      retry: () => globalThis.location.reload(),
    },
    authorization: { client, accountID: () => currentAccountID },
    cms: { client, siteUrl: config.siteUrl },
    accountAccess: { client: createAccountAccessClient(client), sessionRotated: (token) => csrf.set(token) },
    navigation: () => buildAdminNavigationItems(enabledModuleIDs, permissions),
    shell: {
      email: () => principalEmail,
      signOut: async () => {
        await auth.logout();
        accessState.authenticated = false;
        principalEmail = undefined;
        csrf.clear();
        // A full reload drops every cached query and module route of the old session.
        globalThis.location.assign("/login");
      },
    },
  }, {
    isAuthenticated: () => accessState.authenticated,
    isMfaPending: () => accessState.mfaPending,
    enabledModuleIDs: () => enabledModuleIDs,
    permissions: () => permissions,
    isAwaitingAccess: () => accessState.awaitingAccess,
  });
  const routeAccess = createRouteAccess(router, {
    enabledModuleIDs: () => enabledModuleIDs,
    permissions: () => permissions,
  });
  createApp(App)
    .provide(routeAccessKey, routeAccess)
    .use(i18n)
    .use(createPinia())
    .use(VueQueryPlugin, { queryClient: createQueryClient() })
    .use(router)
    .mount(target);
}


export function createClientForConfig(config: RuntimeConfig) {
  const csrf = createCSRFTokenProvider(config.apiBaseUrl);
  return createAPIClient({ baseUrl: config.apiBaseUrl, csrf });
}

function applyDocumentLocale(locale: AdminLocale): void {
  if (typeof document === "undefined") return;
  document.documentElement.lang = locale;
  document.title = `${translate(locale, "common.brand.product")} · ${translate(locale, "common.brand.name")}`;
}
