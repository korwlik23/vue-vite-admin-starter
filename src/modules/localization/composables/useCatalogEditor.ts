import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { onBeforeRouteLeave } from "vue-router";

import { useI18n } from "@/i18n/i18n";
import {
  exportCatalog, getCatalog, importCatalog, updateCatalog, type CatalogExport,
} from "@/modules/localization/api/catalog.client";
import { listLocales, type Locale } from "@/modules/localization/api/locales.client";
import type { APIClient } from "@/shared/api/client";
import { safeError } from "@/shared/api/errors";
import { askConfirm } from "@/shared/composables/useConfirm";

/** Sections the API ships with. The API has no endpoint that lists them, so these are suggestions only. */
export const knownCategories = ["auth", "common", "forms", "marketing", "navigation", "validation"];

interface CatalogTarget { locale: string; category: string }

/**
 * One catalog (language × section) open for editing.
 * Writes always go to the catalog that was opened, not to whatever the pickers show now,
 * so changing a picker without pressing Open can never save one language's text into another.
 */
export function useCatalogEditor(client: APIClient) {
  const { t } = useI18n();
  const locales = ref<Locale[]>([]);
  const locale = ref("");
  const category = ref("common");
  const keyFilter = ref("");
  const opened = ref<CatalogTarget>();
  const entries = ref<Record<string, string>>({});
  const savedEntries = ref<Record<string, string>>({});
  const version = ref(0);
  const loading = ref(true);
  const saving = ref(false);
  const errorMessage = ref("");
  const notice = ref("");
  const transferring = ref<"export" | "import" | "">("");
  const enabledLocales = computed(() => locales.value.filter((item) => item.enabled));
  const dirty = computed(() => JSON.stringify(entries.value) !== JSON.stringify(savedEntries.value));
  const openedLocaleName = computed(() =>
    locales.value.find((item) => item.code === opened.value?.locale)?.name ?? opened.value?.locale ?? "");

  function beforeUnload(event: Event): void {
    if (dirty.value) event.preventDefault();
  }
  async function canDiscard(): Promise<boolean> {
    return !dirty.value || saving.value || askConfirm({
      title: t("catalog.confirm.discard"),
      description: t("catalog.confirm.discard_text"),
      confirmLabel: t("catalog.confirm.discard_action"),
      destructive: true,
    });
  }

  async function initialize(): Promise<void> {
    loading.value = true;
    errorMessage.value = "";
    try {
      locales.value = (await listLocales(client)).items;
      locale.value = enabledLocales.value.find((item) => item.default)?.code ?? enabledLocales.value[0]?.code ?? "";
      if (locale.value) await loadCatalog({ locale: locale.value, category: category.value.trim() });
    } catch (error) {
      errorMessage.value = safeError(error).message;
    } finally {
      loading.value = false;
    }
  }

  async function loadCatalog(target: CatalogTarget): Promise<void> {
    if (!target.locale || !target.category) return;
    loading.value = true;
    try {
      const result = await getCatalog(client, target.locale, target.category);
      entries.value = { ...result.entries };
      savedEntries.value = { ...result.entries };
      version.value = result.version;
      opened.value = { ...target };
    } catch (error) {
      errorMessage.value = safeError(error).message;
    } finally {
      loading.value = false;
    }
  }

  async function requestLoad(): Promise<void> {
    if (!(await canDiscard())) return;
    clearFeedback();
    await loadCatalog({ locale: locale.value, category: category.value.trim() });
  }

  async function saveCatalog(): Promise<void> {
    const target = opened.value;
    if (!target || saving.value) return;
    saving.value = true;
    clearFeedback();
    try {
      const result = await updateCatalog(client, { ...target, entries: entries.value, expected_version: version.value });
      version.value = result.version;
      savedEntries.value = { ...entries.value };
      notice.value = t("catalog.done.saved");
    } catch (error) {
      errorMessage.value = safeError(error).message;
      // Keep the typed text on screen; only the version is refreshed so a retry can succeed.
      await refreshVersion(target);
    } finally {
      saving.value = false;
    }
  }

  async function refreshVersion(target: CatalogTarget): Promise<void> {
    try {
      version.value = (await getCatalog(client, target.locale, target.category)).version;
    } catch {
      // The save error already explains what went wrong.
    }
  }

  async function downloadCatalog(): Promise<void> {
    const target = opened.value;
    if (!target || transferring.value) return;
    transferring.value = "export";
    clearFeedback();
    try {
      const exported = await exportCatalog(client, target.locale, target.category);
      notice.value = t("catalog.done.exported", { file: downloadExport(exported) });
    } catch (error) {
      errorMessage.value = safeError(error).message;
    } finally {
      transferring.value = "";
    }
  }

  async function importFromFile(file: File): Promise<void> {
    const target = opened.value;
    if (!target || transferring.value || !(await canDiscard())) return;
    transferring.value = "import";
    clearFeedback();
    try {
      const payload = parseExport(await file.text());
      if (!payload) throw new Error(t("catalog.error.import_invalid"));
      if (payload.locale !== target.locale || payload.category !== target.category) {
        throw new Error(t("catalog.error.import_mismatch"));
      }
      await importCatalog(client, { ...target, expected_version: version.value, entries: payload.entries });
      // Read back what the server stored rather than assuming the file replaced everything.
      await loadCatalog(target);
      notice.value = t("catalog.done.imported");
    } catch (error) {
      errorMessage.value = safeError(error).message;
    } finally {
      transferring.value = "";
    }
  }

  function clearFeedback(): void { errorMessage.value = ""; notice.value = ""; }
  onMounted(() => {
    globalThis.addEventListener("beforeunload", beforeUnload);
    void initialize();
  });
  onBeforeUnmount(() => globalThis.removeEventListener("beforeunload", beforeUnload));
  onBeforeRouteLeave(() => canDiscard());

  return {
    locales, locale, category, keyFilter, opened, openedLocaleName, entries, version, loading, saving,
    errorMessage, notice, transferring, enabledLocales, dirty, initialize, requestLoad, saveCatalog,
    downloadCatalog, importFromFile,
  };
}

function parseExport(text: string): CatalogExport | undefined {
  let value: unknown;
  try { value = JSON.parse(text); } catch { return undefined; }
  if (typeof value !== "object" || value === null || Array.isArray(value)) return undefined;
  const payload = value as Partial<CatalogExport>;
  const entries: unknown = payload.entries;
  if (typeof payload.locale !== "string" || typeof payload.category !== "string") return undefined;
  if (typeof entries !== "object" || entries === null || Array.isArray(entries)) return undefined;
  if (!Object.values(entries).every((entry) => typeof entry === "string")) return undefined;
  return payload as CatalogExport;
}

function downloadExport(exported: CatalogExport): string {
  const blob = new Blob([JSON.stringify(exported, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `localization-${exported.locale}-${exported.category}.json`;
  link.click();
  URL.revokeObjectURL(url);
  return link.download;
}
