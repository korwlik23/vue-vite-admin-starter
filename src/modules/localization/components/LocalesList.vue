<script setup lang="ts">
import { computed, ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import type { Locale } from "@/modules/localization/api/locales.client";
import { UiListGroup, UiListRow, UiSheet, type UiSheetAction } from "@/shared/components/ui";

/** Phone and tablet version of the languages table: one row per language, actions in an iOS action sheet. */
const props = defineProps<{ locales: Locale[]; busy: string }>();
const emit = defineEmits<{
  enable: [locale: Locale, enabled: boolean];
  select: [locale: Locale, selectable: boolean];
  default: [locale: Locale];
}>();

const { t } = useI18n();
const picked = ref<Locale>();

function summary(locale: Locale): string {
  return [
    locale.code,
    locale.enabled ? t("locales.status.on") : t("locales.status.off"),
    ...(locale.enabled ? [locale.selectable ? t("locales.switcher.shown") : t("locales.switcher.hidden")] : []),
  ].join(" · ");
}

/** Only the choices the API accepts for this language: the default can never be turned off. */
const actions = computed((): UiSheetAction[] => {
  const locale = picked.value;
  if (!locale) return [];
  const list: UiSheetAction[] = [];
  if (locale.enabled) {
    list.push({ id: "switcher", label: t(locale.selectable ? "locales.action.hide_of" : "locales.action.show_of", { name: locale.name }) });
    if (!locale.default) list.push({ id: "default", label: t("locales.action.default") });
  }
  if (!locale.default) {
    list.push(locale.enabled
      ? { id: "disable", label: t("locales.action.disable"), destructive: true }
      : { id: "enable", label: t("locales.action.enable") });
  }
  return list;
});

function run(id: string): void {
  const locale = picked.value;
  if (!locale) return;
  if (id === "switcher") emit("select", locale, !locale.selectable);
  if (id === "default") emit("default", locale);
  if (id === "enable") emit("enable", locale, true);
  if (id === "disable") emit("enable", locale, false);
}
</script>

<template>
  <UiListGroup
    :header="t('locales.list.title')"
    :footer="t('locales.default_note')"
  >
    <UiListRow
      v-for="locale in props.locales"
      :key="locale.id"
      button
      :title="locale.name"
      :subtitle="summary(locale)"
      :value="locale.default ? t('locales.status.default') : ''"
      :disabled="props.busy !== ''"
      @select="picked = locale"
    />
  </UiListGroup>
  <UiSheet
    :open="picked !== undefined"
    :title="picked?.name ?? ''"
    :message="picked ? summary(picked) : ''"
    :actions="actions"
    :cancel-label="t('common.actions.cancel')"
    @select="run"
    @close="picked = undefined"
  />
</template>
