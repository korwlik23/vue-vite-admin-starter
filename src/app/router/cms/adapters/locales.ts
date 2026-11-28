import type { RouteLocationNormalizedLoaded } from "vue-router";

import { listLocales, type Locale } from "@/modules/localization/api/locales.client";
import type { APIClient } from "@/shared/api/client";

/**
 * Site languages for pickers on content screens. A person may lack the localization permission;
 * then the screens fall back to plain inputs instead of failing to load.
 */
export async function loadLocaleOptions(client: APIClient): Promise<Locale[]> {
  try {
    return (await listLocales(client)).items.filter((locale) => locale.enabled);
  } catch {
    return [];
  }
}

/** The language code chosen in the URL (?locale=th), else the site default, else English. */
export function localeCodeFromRoute(route: RouteLocationNormalizedLoaded, locales: readonly Locale[] = []): string {
  const value = route.query.locale;
  if (typeof value === "string" && value.trim() !== "") return value;
  return locales.find((locale) => locale.default)?.code ?? "en";
}
