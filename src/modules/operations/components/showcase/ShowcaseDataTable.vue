<script setup lang="ts">
import { ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import { UiBadge, UiButton, UiCard, UiDataTable, UiSelectionBar, UiSwitch, type UiSort } from "@/shared/components/ui";

interface Page { id: string; title: string; status: "published" | "draft"; views: number }

/** A table from data: sort by a column, tick rows, see the loading state. */
const { t, formatNumber } = useI18n();
const rows: Page[] = [
  { id: "home", title: "Home", status: "published", views: 9120 },
  { id: "pricing", title: "Pricing", status: "published", views: 940 },
  { id: "about", title: "About", status: "draft", views: 0 },
];
const sort = ref<UiSort>({ key: "views", direction: "desc" });
const selected = ref<string[]>(["home"]);
const loading = ref(false);
</script>

<template>
  <UiCard
    :title="t('components.data_table.title')"
    :description="t('components.data_table.description')"
  >
    <div class="showcase-stack">
      <div class="showcase-row">
        <span>{{ t("components.data_table.loading") }}</span><UiSwitch
          v-model="loading"
          :label="t('components.data_table.loading')"
        />
      </div>
      <UiSelectionBar
        :count="selected.length"
        @clear="selected = []"
      >
        <UiButton
          variant="danger-quiet"
          size="sm"
          @click="selected = []"
        >
          {{ t("components.actions.delete") }}
        </UiButton>
      </UiSelectionBar>
      <UiDataTable
        v-model:sort="sort"
        v-model:selected="selected"
        :caption="t('components.data_table.title')"
        :rows="rows"
        :row-key="(row) => row.id"
        :row-label="(row) => row.title"
        :loading="loading"
        :columns="[{ key: 'title', label: t('components.data_table.page'), sortable: true }, { key: 'status', label: t('components.tables.status') }, { key: 'views', label: t('components.stats.visits'), sortable: true, align: 'end' }]"
      >
        <template #cell-status="{ row }">
          <UiBadge :variant="row.status === 'published' ? 'success' : 'neutral'">
            {{ t(`components.status.${row.status}`) }}
          </UiBadge>
        </template>
        <template #cell-views="{ row }">
          {{ formatNumber(row.views) }}
        </template>
      </UiDataTable>
    </div>
  </UiCard>
</template>

<style scoped>
.showcase-stack { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-4); }
.showcase-row { display: flex; align-items: center; justify-content: flex-end; gap: var(--space-3); color: var(--color-text-muted); font-size: var(--text-sm); }
</style>
