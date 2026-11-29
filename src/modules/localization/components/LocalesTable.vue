<script setup lang="ts">
import { useI18n } from "@/i18n/i18n";
import type { Locale } from "@/modules/localization/api/locales.client";
import { UiBadge, UiButton, UiTableFrame } from "@/shared/components/ui";

defineProps<{ locales: Locale[]; busy: string }>();
defineEmits<{
  enable: [locale: Locale, enabled: boolean];
  select: [locale: Locale, selectable: boolean];
  default: [locale: Locale];
}>();

const { t } = useI18n();
</script>

<template>
  <UiTableFrame>
    <table class="locales-table">
      <caption class="sr-only">
        {{ t("locales.list.caption") }}
      </caption>
      <thead>
        <tr>
          <th scope="col">
            {{ t("locales.field.language") }}
          </th>
          <th
            scope="col"
            class="direction"
          >
            {{ t("locales.field.direction") }}
          </th>
          <th scope="col">
            {{ t("locales.field.status") }}
          </th>
          <th scope="col">
            {{ t("locales.field.switcher") }}
          </th>
          <th scope="col">
            <span class="sr-only">{{ t("locales.field.actions") }}</span>
          </th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="locale in locales"
          :key="locale.id"
        >
          <th scope="row">
            <span class="locale-name">
              <span>{{ locale.name }}</span>
              <span class="mono muted">{{ locale.code }}</span>
            </span>
          </th>
          <td class="direction">
            {{ t(`locales.direction.${locale.direction}`) }}
          </td>
          <td>
            <span class="badges">
              <UiBadge :variant="locale.enabled ? 'success' : 'neutral'">
                {{ locale.enabled ? t("locales.status.on") : t("locales.status.off") }}
              </UiBadge>
              <UiBadge
                v-if="locale.default"
                variant="info"
              >
                {{ t("locales.status.default") }}
              </UiBadge>
            </span>
          </td>
          <td>
            <span class="switcher">
              <span :class="locale.selectable ? '' : 'muted'">
                {{ locale.selectable ? t("locales.switcher.shown") : t("locales.switcher.hidden") }}
              </span>
              <UiButton
                v-if="locale.enabled"
                type="button"
                variant="ghost"
                size="sm"
                :disabled="busy !== ''"
                :aria-label="t(locale.selectable ? 'locales.action.hide_of' : 'locales.action.show_of', { name: locale.name })"
                @click="$emit('select', locale, !locale.selectable)"
              >
                {{ locale.selectable ? t("locales.action.hide") : t("locales.action.show") }}
              </UiButton>
            </span>
          </td>
          <td class="row-actions">
            <span
              v-if="locale.default"
              class="muted note"
            >{{ t("locales.default_note") }}</span>
            <template v-else>
              <UiButton
                v-if="locale.enabled"
                type="button"
                variant="secondary"
                size="sm"
                :disabled="busy !== ''"
                :loading="busy === locale.id"
                :aria-label="t('locales.action.default_of', { name: locale.name })"
                @click="$emit('default', locale)"
              >
                {{ t("locales.action.default") }}
              </UiButton>
              <UiButton
                type="button"
                :variant="locale.enabled ? 'danger-quiet' : 'secondary'"
                size="sm"
                :disabled="busy !== ''"
                :aria-label="t(locale.enabled ? 'locales.action.disable_of' : 'locales.action.enable_of', { name: locale.name })"
                @click="$emit('enable', locale, !locale.enabled)"
              >
                {{ locale.enabled ? t("locales.action.disable") : t("locales.action.enable") }}
              </UiButton>
            </template>
          </td>
        </tr>
      </tbody>
    </table>
  </UiTableFrame>
</template>

<style scoped>
.locales-table th[scope="row"], .locales-table td { vertical-align: middle; }
.locales-table th[scope="row"] { font-weight: 600; text-align: start; }
.locale-name { display: grid; gap: var(--space-1); }
.locale-name .muted { font-size: var(--text-sm); font-weight: 400; }
.badges, .switcher { display: inline-flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); }
.row-actions { white-space: nowrap; text-align: end; }
.row-actions > * + * { margin-inline-start: var(--space-2); }
.note { font-size: var(--text-sm); white-space: normal; }
/* Phones: drop the least useful column and let the rest scroll inside the frame rather than wrap word by word. */
@media (max-width: 40rem) {
  .direction { display: none; }
  .locales-table th, .locales-table td { white-space: nowrap; }
  .note { white-space: nowrap; }
}
</style>
