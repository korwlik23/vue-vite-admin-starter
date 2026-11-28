import { describe, expect, it } from "vitest";

import { createI18n, translate } from "@/i18n/i18n";
import { readPreferredLocale } from "@/i18n/locale-preference";
import { loadBundledCatalog } from "@/i18n/load-catalog";

describe("admin i18n", () => {
  it("translates by category, falls back to English, then to the key", () => {
    expect(translate("th", "navigation.item.users")).toBe("ผู้ใช้");
    expect(translate("en", "navigation.item.users")).toBe("Users");
    expect(translate("th", "navigation.no_such_key")).toBe("navigation.no_such_key");
    expect(translate("en", "nocategory")).toBe("nocategory");
  });

  it("switches language at runtime", () => {
    const i18n = createI18n({ locale: "en" });
    expect(i18n.t("common.actions.save")).toBe("Save");
    i18n.setLocale("th");
    expect(i18n.t("common.actions.save")).toBe("บันทึก");
  });

  it("prefers a saved choice, then the browser language, then English", () => {
    const storage = (value: string | null) => ({ getItem: () => value });
    expect(readPreferredLocale(storage("th"), ["en-US"])).toBe("th");
    expect(readPreferredLocale(storage("fr"), ["th-TH", "en"])).toBe("th");
    expect(readPreferredLocale(storage(null), ["de-DE"])).toBe("en");
    expect(readPreferredLocale({ getItem: () => { throw new Error("blocked"); } }, ["th"])).toBe("th");
  });

  it("keeps Thai and English catalogs in step", () => {
    for (const category of ["common", "auth", "navigation", "dashboard", "validation", "publishing", "media", "menus", "seo"]) {
      const english = Object.keys(loadBundledCatalog("en", category) ?? {}).sort();
      const thai = Object.keys(loadBundledCatalog("th", category) ?? {}).sort();
      expect(thai, category).toEqual(english);
    }
  });

  it("ignores prototype names as locales", () => {
    expect(loadBundledCatalog("__proto__", "common")).toBeUndefined();
  });
});
