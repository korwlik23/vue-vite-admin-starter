import { onMounted, ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import {
  createLocale, listLocales, setDefaultLocale, updateLocaleStatus, type Locale,
} from "@/modules/localization/api/locales.client";
import type { APIClient } from "@/shared/api/client";
import { safeError } from "@/shared/api/errors";
import { askConfirm } from "@/shared/composables/useConfirm";
import { useMutationState } from "@/shared/composables/useMutationState";

export interface NewLocale { code: string; name: string; direction: "ltr" | "rtl" }

/**
 * The language registry and the three switches the API allows on it.
 * The API rejects "shown in switcher" on a language that is off, and never lets the default be turned off.
 */
export function useLocaleRegistry(client: APIClient) {
  const { t } = useI18n();
  const locales = ref<Locale[]>([]);
  const loading = ref(true);
  const error = ref("");
  const mutation = useMutationState();

  async function load(): Promise<void> {
    loading.value = true;
    error.value = "";
    try {
      locales.value = (await listLocales(client)).items;
    } catch (cause) {
      error.value = safeError(cause).message;
    } finally {
      loading.value = false;
    }
  }

  async function add(input: NewLocale): Promise<boolean> {
    const code = input.code.trim();
    const name = input.name.trim();
    if (!code || !name) {
      mutation.error.value = t("locales.create.required");
      return false;
    }
    const created = await mutation.run(
      "new",
      () => createLocale(client, { code, name, direction: input.direction }),
      t("locales.create.done", { name }),
    );
    if (created) locales.value = [...locales.value, created];
    return created !== undefined;
  }

  async function setEnabled(locale: Locale, enabled: boolean): Promise<void> {
    if (locale.default && !enabled) return;
    if (!enabled && !(await askConfirm({
      title: t("locales.confirm.disable", { name: locale.name }),
      description: t("locales.confirm.disable_text", { name: locale.name }),
      confirmLabel: t("locales.action.disable"),
      destructive: true,
    }))) return;
    // Turning a language off also takes it out of the switcher; the API refuses the other combination.
    await writeStatus(locale, enabled, enabled ? locale.selectable : false,
      t(enabled ? "locales.done.enabled" : "locales.done.disabled", { name: locale.name }));
  }

  async function setSelectable(locale: Locale, selectable: boolean): Promise<void> {
    if (!locale.enabled) return;
    await writeStatus(locale, true, selectable,
      t(selectable ? "locales.done.shown" : "locales.done.hidden", { name: locale.name }));
  }

  async function writeStatus(locale: Locale, enabled: boolean, selectable: boolean, success: string): Promise<void> {
    const result = await mutation.run(
      locale.id,
      () => updateLocaleStatus(client, locale.id, { enabled, selectable, expected_version: locale.version ?? 1 }),
      success,
    );
    if (result) {
      locales.value = locales.value.map((item) => item.id === locale.id
        ? { ...item, enabled: result.enabled, selectable: result.selectable, version: result.version }
        : item);
    } else {
      await refreshAfterFailure();
    }
  }

  async function makeDefault(locale: Locale): Promise<void> {
    if (locale.default || !locale.enabled) return;
    if (!(await askConfirm({
      title: t("locales.confirm.default", { name: locale.name }),
      description: t("locales.confirm.default_text", { name: locale.name }),
      confirmLabel: t("locales.action.default"),
    }))) return;
    const result = await mutation.run(
      locale.id,
      () => setDefaultLocale(client, locale.id, locale.version ?? 1),
      t("locales.done.default", { name: locale.name }),
    );
    // Both the new and the previous default get a new version, so read the registry again.
    if (result) await reloadQuietly();
    else await refreshAfterFailure();
  }

  /** A failed write usually means someone else changed the row; show the current state, keep the error. */
  async function refreshAfterFailure(): Promise<void> {
    const message = mutation.error.value;
    await reloadQuietly();
    mutation.error.value = message;
  }

  async function reloadQuietly(): Promise<void> {
    try {
      locales.value = (await listLocales(client)).items;
    } catch (cause) {
      mutation.error.value = safeError(cause).message;
    }
  }

  onMounted(() => void load());

  return { locales, loading, error, mutation, load, add, setEnabled, setSelectable, makeDefault };
}
