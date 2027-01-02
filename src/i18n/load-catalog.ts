import authEN from "@/locales/en/auth.json";
import commonEN from "@/locales/en/common.json";
import dashboardEN from "@/locales/en/dashboard.json";
import navigationEN from "@/locales/en/navigation.json";
import mediaEN from "@/locales/en/media.json";
import menusEN from "@/locales/en/menus.json";
import publishingEN from "@/locales/en/publishing.json";
import seoEN from "@/locales/en/seo.json";
import membershipsEN from "@/locales/en/memberships.json";
import notificationsEN from "@/locales/en/notifications.json";
import profileEN from "@/locales/en/profile.json";
import rolesEN from "@/locales/en/roles.json";
import usersEN from "@/locales/en/users.json";
import auditEN from "@/locales/en/audit.json";
import catalogEN from "@/locales/en/catalog.json";
import componentsEN from "@/locales/en/components.json";
import jobsEN from "@/locales/en/jobs.json";
import localesEN from "@/locales/en/locales.json";
import modulesEN from "@/locales/en/modules.json";
import settingsEN from "@/locales/en/settings.json";
import apiKeysEN from "@/locales/en/api_keys.json";
import featureFlagsEN from "@/locales/en/feature_flags.json";
import analyticsEN from "@/locales/en/analytics.json";
import importExportEN from "@/locales/en/import_export.json";
import oidcEN from "@/locales/en/oidc.json";
import searchEN from "@/locales/en/search.json";
import webhooksEN from "@/locales/en/webhooks.json";
import uiEN from "@/locales/en/ui.json";
import validationEN from "@/locales/en/validation.json";
import authTH from "@/locales/th/auth.json";
import commonTH from "@/locales/th/common.json";
import dashboardTH from "@/locales/th/dashboard.json";
import navigationTH from "@/locales/th/navigation.json";
import mediaTH from "@/locales/th/media.json";
import menusTH from "@/locales/th/menus.json";
import publishingTH from "@/locales/th/publishing.json";
import seoTH from "@/locales/th/seo.json";
import membershipsTH from "@/locales/th/memberships.json";
import notificationsTH from "@/locales/th/notifications.json";
import profileTH from "@/locales/th/profile.json";
import rolesTH from "@/locales/th/roles.json";
import usersTH from "@/locales/th/users.json";
import auditTH from "@/locales/th/audit.json";
import catalogTH from "@/locales/th/catalog.json";
import componentsTH from "@/locales/th/components.json";
import jobsTH from "@/locales/th/jobs.json";
import localesTH from "@/locales/th/locales.json";
import modulesTH from "@/locales/th/modules.json";
import settingsTH from "@/locales/th/settings.json";
import apiKeysTH from "@/locales/th/api_keys.json";
import featureFlagsTH from "@/locales/th/feature_flags.json";
import analyticsTH from "@/locales/th/analytics.json";
import importExportTH from "@/locales/th/import_export.json";
import oidcTH from "@/locales/th/oidc.json";
import searchTH from "@/locales/th/search.json";
import webhooksTH from "@/locales/th/webhooks.json";
import uiTH from "@/locales/th/ui.json";
import validationTH from "@/locales/th/validation.json";
import {
  parseCatalog,
  parseCatalogCategory,
  type Catalog,
} from "@/i18n/catalog-schema";

const bundles: Record<string, Record<string, unknown>> = {
  en: {
    auth: authEN,
    common: commonEN,
    dashboard: dashboardEN,
    navigation: navigationEN,
    media: mediaEN,
    menus: menusEN,
    publishing: publishingEN,
    seo: seoEN,
    memberships: membershipsEN,
    notifications: notificationsEN,
    profile: profileEN,
    roles: rolesEN,
    users: usersEN,
    audit: auditEN,
    catalog: catalogEN,
    components: componentsEN,
    jobs: jobsEN,
    locales: localesEN,
    modules: modulesEN,
    settings: settingsEN,
    api_keys: apiKeysEN,
    feature_flags: featureFlagsEN,
    oidc: oidcEN,
    webhooks: webhooksEN,
    search: searchEN,
    import_export: importExportEN,
    analytics: analyticsEN,
    ui: uiEN,
    validation: validationEN,
  },
  th: {
    auth: authTH,
    common: commonTH,
    dashboard: dashboardTH,
    navigation: navigationTH,
    media: mediaTH,
    menus: menusTH,
    publishing: publishingTH,
    seo: seoTH,
    memberships: membershipsTH,
    notifications: notificationsTH,
    profile: profileTH,
    roles: rolesTH,
    users: usersTH,
    audit: auditTH,
    catalog: catalogTH,
    components: componentsTH,
    jobs: jobsTH,
    locales: localesTH,
    modules: modulesTH,
    settings: settingsTH,
    api_keys: apiKeysTH,
    feature_flags: featureFlagsTH,
    oidc: oidcTH,
    webhooks: webhooksTH,
    search: searchTH,
    import_export: importExportTH,
    analytics: analyticsTH,
    ui: uiTH,
    validation: validationTH,
  },
};

const parsed = new Map<string, Catalog | undefined>();

/** Bundled catalogs are validated once, then served from memory. */
export function loadBundledCatalog(
  locale: string,
  category: string,
): Catalog | undefined {
  const safeCategory = parseCatalogCategory(category);
  const cacheKey = `${locale}:${safeCategory}`;
  if (parsed.has(cacheKey)) return parsed.get(cacheKey);
  const localeBundle = Object.hasOwn(bundles, locale) ? bundles[locale] : undefined;
  const value = localeBundle !== undefined && Object.hasOwn(localeBundle, safeCategory)
    ? localeBundle[safeCategory]
    : undefined;
  const catalog = value === undefined ? undefined : parseCatalog(value);
  parsed.set(cacheKey, catalog);
  return catalog;
}
