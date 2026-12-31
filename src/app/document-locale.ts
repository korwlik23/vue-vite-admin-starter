import { translate } from "@/i18n/i18n";
import type { AdminLocale } from "@/i18n/locale-preference";

export function applyDocumentLocale(locale: AdminLocale): void {
  if (typeof document === "undefined") return;
  document.documentElement.lang = locale;
  document.title = `${translate(locale, "common.brand.product")} · ${translate(locale, "common.brand.name")}`;
}
