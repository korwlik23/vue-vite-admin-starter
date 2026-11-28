import { inject, readonly, ref, type App, type InjectionKey, type Ref } from "vue";

import { loadBundledCatalog } from "@/i18n/load-catalog";
import type { AdminLocale } from "@/i18n/locale-preference";

export type TranslationParams = Readonly<Record<string, string | number>>;

export interface AdminI18n {
  readonly locale: Readonly<Ref<AdminLocale>>;
  /** Looks up "category.key" (e.g. "auth.login.submit"), falling back to English, then the key. */
  t(key: string, params?: TranslationParams): string;
  setLocale(locale: AdminLocale): void;
  formatDate(value: string | Date, options?: Intl.DateTimeFormatOptions): string;
  formatNumber(value: number): string;
}

const i18nKey: InjectionKey<AdminI18n> = Symbol("admin-i18n");

export function createI18n(options: {
  locale: AdminLocale;
  onChange?: (locale: AdminLocale) => void;
}): AdminI18n & { install(app: App): void } {
  const locale = ref<AdminLocale>(options.locale);
  const i18n: AdminI18n = {
    locale: readonly(locale),
    t: (key, params) => translate(locale.value, key, params),
    setLocale(next) {
      if (next === locale.value) return;
      locale.value = next;
      options.onChange?.(next);
    },
    formatDate: (value, format = { dateStyle: "medium" }) => {
      const date = value instanceof Date ? value : new Date(value);
      return Number.isNaN(date.getTime()) ? "" : new Intl.DateTimeFormat(intlLocale(locale.value), format).format(date);
    },
    formatNumber: (value) => new Intl.NumberFormat(intlLocale(locale.value)).format(value),
  };
  return {
    ...i18n,
    install(app: App) {
      app.provide(i18nKey, i18n);
    },
  };
}

/** Components rendered outside the app (unit tests, isolated mounts) get English. */
const fallbackI18n = createI18n({ locale: "en" });

export function useI18n(): AdminI18n {
  return inject(i18nKey, fallbackI18n);
}

export function translate(locale: AdminLocale, key: string, params?: TranslationParams): string {
  const dot = key.indexOf(".");
  if (dot < 1) return key;
  const category = key.slice(0, dot);
  const entry = key.slice(dot + 1);
  const text = lookup(locale, category, entry) ?? lookup("en", category, entry) ?? key;
  return params === undefined ? text : text.replace(/\{(\w+)\}/g, (match, name: string) => (name in params ? String(params[name]) : match));
}

function lookup(locale: AdminLocale, category: string, entry: string): string | undefined {
  try {
    return loadBundledCatalog(locale, category)?.[entry];
  } catch {
    return undefined;
  }
}

function intlLocale(locale: AdminLocale): string {
  // Thai dates read best with the Buddhist calendar and Thai digits left as Arabic numerals.
  return locale === "th" ? "th-TH-u-nu-latn" : "en-GB";
}
