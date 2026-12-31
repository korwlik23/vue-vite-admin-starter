<script setup lang="ts">
import { RouterLink } from "vue-router";

import { useI18n } from "@/i18n/i18n";
import type { PublishingContentListItem } from "@/modules/publishing/api/content.client";
import ContentRows from "@/modules/publishing/components/ContentRows.vue";
import PublishingTabs from "@/modules/publishing/components/PublishingTabs.vue";
import { contentEditPath, contentHistoryPath, contentStatusVariant } from "@/modules/publishing/content-status";
import ScreenState from "@/shared/components/feedback/ScreenState.vue";
import UiBadge from "@/shared/components/ui/UiBadge.vue";
import UiButtonLink from "@/shared/components/ui/UiButtonLink.vue";
import UiEmptyState from "@/shared/components/ui/UiEmptyState.vue";
import UiPage from "@/shared/components/ui/UiPage.vue";
import UiPageHeader from "@/shared/components/ui/UiPageHeader.vue";
import UiSelect from "@/shared/components/ui/UiSelect.vue";
import UiTableFrame from "@/shared/components/ui/UiTableFrame.vue";
import { useCompactLayout } from "@/shared/composables/useCompactLayout";

/** Every page and post in the current language, newest change first. */
const props = withDefaults(defineProps<{
  items?: readonly PublishingContentListItem[];
  locales?: readonly { code: string; name: string }[];
  locale?: string;
  loading?: boolean;
  error?: string;
  forbidden?: boolean;
  retry?: (() => void) | undefined;
  navigate?: ((to: string) => unknown) | undefined;
}>(), { items: () => [], locales: () => [], locale: "en", loading: false, error: "", forbidden: false, retry: undefined, navigate: undefined });

const { t } = useI18n();
const compact = useCompactLayout();

function showLocale(code: string | number): void {
  void props.navigate?.(`/publishing/content?locale=${encodeURIComponent(String(code))}`);
}
</script>

<template>
  <UiPage>
    <UiPageHeader
      :title="t('publishing.list.title')"
      :description="t('publishing.list.summary')"
    >
      <template #actions>
        <UiButtonLink :to="`/publishing/content/new?locale=${encodeURIComponent(locale)}`">
          {{ t("publishing.list.new") }}
        </UiButtonLink>
      </template>
    </UiPageHeader>
    <PublishingTabs />
    <label
      v-if="locales.length > 1"
      class="field content-locale"
    >
      {{ t("publishing.field.locale") }}
      <UiSelect
        :model-value="locale"
        name="locale_filter"
        @update:model-value="showLocale"
      >
        <option
          v-for="option in locales"
          :key="option.code"
          :value="option.code"
        >
          {{ option.name }} ({{ option.code }})
        </option>
      </UiSelect>
    </label>
    <ScreenState
      :forbidden="forbidden"
      :loading="loading"
      :error="error"
      :retry="retry"
      :loading-label="t('publishing.list.loading')"
    >
      <UiEmptyState
        v-if="items.length === 0"
        :title="t('publishing.list.empty_title')"
        :description="t('publishing.list.empty_body')"
      />
      <ContentRows
        v-else-if="compact"
        :items="items"
        :locale="locale"
      />
      <UiTableFrame v-else>
        <table class="content-table">
          <caption class="sr-only">
            {{ t("publishing.list.title") }}
          </caption>
          <thead>
            <tr>
              <th scope="col">
                {{ t("publishing.field.title") }}
              </th>
              <th scope="col">
                {{ t("publishing.field.kind") }}
              </th>
              <th scope="col">
                {{ t("publishing.field.status") }}
              </th>
              <th scope="col">
                {{ t("publishing.field.version") }}
              </th>
              <th scope="col">
                <span class="sr-only">{{ t("publishing.list.actions") }}</span>
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="item in items"
              :key="item.content_id"
            >
              <th scope="row">
                <div class="content-table__name">
                  <RouterLink
                    :to="contentEditPath(item, locale)"
                    class="content-table__title"
                  >
                    {{ item.title }}
                  </RouterLink>
                  <span class="mono muted">{{ item.path }}</span>
                </div>
              </th>
              <td>{{ t(`publishing.kind.${item.kind}`) }}</td>
              <td>
                <UiBadge :variant="contentStatusVariant(item.translation_status)">
                  {{ t(`publishing.status.${item.translation_status}`) }}
                </UiBadge>
              </td>
              <td class="mono">
                v{{ item.content_version }}
              </td>
              <td class="content-table__actions">
                <RouterLink :to="contentHistoryPath(item, locale)">
                  {{ t("publishing.list.history") }}
                </RouterLink>
              </td>
            </tr>
          </tbody>
        </table>
      </UiTableFrame>
    </ScreenState>
  </UiPage>
</template>

<style scoped>
.content-locale {
  max-width: 16rem;
}

.content-table th[scope="row"] {
  vertical-align: middle;
  color: var(--color-text);
  font-size: var(--text-sm);
  text-transform: none;
}

.content-table__name {
  display: grid;
  gap: var(--space-1);
}

.content-table__title {
  color: var(--color-text);
  font-weight: 600;
  text-decoration: none;
}

.content-table__title:hover {
  color: var(--color-action);
  text-decoration: underline;
}

.content-table td {
  font-size: var(--text-sm);
  vertical-align: middle;
}

.content-table__actions {
  text-align: end;
  white-space: nowrap;
}
</style>
