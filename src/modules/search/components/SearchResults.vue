<script setup lang="ts">
import { useI18n } from "@/i18n/i18n";
import { contentEditPath, contentStatusVariant } from "@/modules/publishing/content-status";
import type { SearchHit } from "@/modules/search/api/search.client";
import { UiBadge, UiListGroup, UiListRow } from "@/shared/components/ui";

/** Found content, best match first. A row opens the editor. */
defineProps<{ items: readonly SearchHit[]; locale: string }>();

const { t } = useI18n();
</script>

<template>
  <UiListGroup
    class="search-results"
    :label="t('search.results')"
  >
    <UiListRow
      v-for="item in items"
      :key="item.translation_id"
      :to="contentEditPath(item, locale)"
      :title="item.title"
      :subtitle="[item.path, item.summary].filter(Boolean).join(' · ')"
    >
      <template #trailing>
        <UiBadge :variant="contentStatusVariant(item.status)">
          {{ t(`publishing.status.${item.status}`) }}
        </UiBadge>
      </template>
    </UiListRow>
  </UiListGroup>
</template>

<style scoped>
.search-results {
  width: 100%;
}
</style>
