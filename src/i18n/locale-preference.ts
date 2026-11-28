/** Admin UI languages shipped with bundled catalogs. */
export const adminLocales = [
  { code: "en", name: "English", short: "EN" },
  { code: "th", name: "ไทย", short: "TH" },
] as const;

export type AdminLocale = (typeof adminLocales)[number]["code"];

const storageKey = "admin.locale";

export function isAdminLocale(value: unknown): value is AdminLocale {
  return adminLocales.some((locale) => locale.code === value);
}

/** A saved choice wins; otherwise the first browser language we support; otherwise English. */
export function readPreferredLocale(
  storage: Pick<Storage, "getItem"> | undefined,
  languages: readonly string[],
): AdminLocale {
  let saved: string | null;
  try {
    saved = storage?.getItem(storageKey) ?? null;
  } catch {
    saved = null;
  }
  if (isAdminLocale(saved)) return saved;
  for (const language of languages) {
    const base = language.toLowerCase().split("-")[0];
    if (isAdminLocale(base)) return base;
  }
  return "en";
}

export function savePreferredLocale(storage: Pick<Storage, "setItem"> | undefined, locale: AdminLocale): void {
  try {
    storage?.setItem(storageKey, locale);
  } catch {
    // Private mode or a full quota only loses the remembered choice.
  }
}
