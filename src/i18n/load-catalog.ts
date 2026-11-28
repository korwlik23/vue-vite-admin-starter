import authEN from "@/locales/en/auth.json";
import commonEN from "@/locales/en/common.json";
import dashboardEN from "@/locales/en/dashboard.json";
import navigationEN from "@/locales/en/navigation.json";
import validationEN from "@/locales/en/validation.json";
import authTH from "@/locales/th/auth.json";
import commonTH from "@/locales/th/common.json";
import dashboardTH from "@/locales/th/dashboard.json";
import navigationTH from "@/locales/th/navigation.json";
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
    validation: validationEN,
  },
  th: {
    auth: authTH,
    common: commonTH,
    dashboard: dashboardTH,
    navigation: navigationTH,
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
