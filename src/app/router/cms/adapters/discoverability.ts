import type { RouteLocationNormalizedLoaded } from "vue-router";

import {
  listDiscoverabilityAudits,
  runDiscoverabilityAudit,
} from "@/modules/discoverability/api/audits.client";
import {
  createDiscoverabilityRedirect,
  deleteDiscoverabilityRedirect,
  listDiscoverabilityRedirects,
  updateDiscoverabilityRedirect,
} from "@/modules/discoverability/api/redirects.client";
import {
  getDiscoverabilitySEO,
  updateDiscoverabilitySEO,
} from "@/modules/discoverability/api/settings.client";
import type { APIClient } from "@/shared/api/client";
import type { CMSRouteAdapter } from "@/app/router/cms/CMSRouteLoader.vue";
import { loadLocaleOptions } from "@/app/router/cms/adapters/locales";
import { listAllContent } from "@/app/router/cms/adapters/publishing";

export function redirectsAdapter(client: APIClient): CMSRouteAdapter {
  return {
    initial: {
      redirects: [],
      create: (input: Parameters<typeof createDiscoverabilityRedirect>[1]) => createDiscoverabilityRedirect(client, input),
      update: ({ id, ...input }: Parameters<typeof updateDiscoverabilityRedirect>[2] & { id: string }) => updateDiscoverabilityRedirect(client, id, input),
      remove: ({ id, expected_version }: { id: string; expected_version: number }) => deleteDiscoverabilityRedirect(client, id, { expected_version }),
    },
    load: async () => {
      const [redirects, locales] = await Promise.all([
        listDiscoverabilityRedirects(client, { limit: 100 }),
        loadLocaleOptions(client),
      ]);
      return { redirects: redirects.items, locales };
    },
  };
}

export function discoverabilityAdapter(client: APIClient, route: RouteLocationNormalizedLoaded): CMSRouteAdapter {
  let localeID = "";
  return {
    initial: {
      audits: [],
      seo: undefined,
      runAudit: (input: Parameters<typeof runDiscoverabilityAudit>[1]) => runDiscoverabilityAudit(client, input ?? { content_id: "", locale_id: localeID }),
      saveSEO: (input: Parameters<typeof updateDiscoverabilitySEO>[1]) => updateDiscoverabilitySEO(client, input),
    },
    load: async () => {
      const locales = await loadLocaleOptions(client);
      const requested = route.query.locale;
      const locale = locales.find((item) => item.code === requested) ?? locales.find((item) => item.default) ?? locales[0];
      if (!locale) return { audits: [], seo: undefined, locales };
      localeID = locale.id;
      const [seo, audits, content] = await Promise.all([
        getDiscoverabilitySEO(client, localeID),
        listDiscoverabilityAudits(client, { localeId: localeID, limit: 100 }),
        // Only used to name content in the audit picker; SEO still works for people who cannot read content.
        listAllContent(client, locale.code).catch(() => []),
      ]);
      return { seo, audits: audits.items, locales, content };
    },
  };
}
