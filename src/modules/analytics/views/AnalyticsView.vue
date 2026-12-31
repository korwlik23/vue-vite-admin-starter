<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";

import { useI18n } from "@/i18n/i18n";
import { getAnalyticsReport, type AnalyticsReport } from "@/modules/analytics/api/report.client";
import DailyViewsChart from "@/modules/analytics/components/DailyViewsChart.vue";
import ViewsTable from "@/modules/analytics/components/ViewsTable.vue";
import type { APIClient } from "@/shared/api/client";
import { safeError } from "@/shared/api/errors";
import ScreenState from "@/shared/components/feedback/ScreenState.vue";
import { UiCard, UiEmptyState, UiPage, UiPageHeader, UiSegmented } from "@/shared/components/ui";

const props = defineProps<{ client: APIClient }>();

const { t, formatDate, formatNumber } = useI18n();
const range = ref<"7" | "30" | "90">("30");
const report = ref<AnalyticsReport>();
const loading = ref(false);
const error = ref("");
let latest = 0;

const ranges = computed(() => (["7", "30", "90"] as const).map((value) => ({ value, label: t("analytics.days", { count: value }) })));
const dayRows = computed(() => [...(report.value?.days ?? [])].reverse()
  .map((day) => ({ name: formatDate(day.date, { dateStyle: "medium", timeZone: "UTC" }), views: day.views })));
const pageRows = computed(() => (report.value?.pages ?? [])
  .map((page) => ({ name: page.path === "*" ? t("analytics.other_pages") : page.path, note: page.locale, views: page.views })));

onMounted(() => void load());
watch(range, () => void load());

async function load(): Promise<void> {
  const request = ++latest;
  loading.value = true;
  error.value = "";
  try {
    const next = await getAnalyticsReport(props.client, Number(range.value));
    if (request === latest) report.value = next;
  } catch (cause) {
    if (request === latest) error.value = safeError(cause).message;
  } finally {
    if (request === latest) loading.value = false;
  }
}
</script>

<template>
  <UiPage>
    <UiPageHeader
      :title="t('analytics.title')"
      :description="t('analytics.summary')"
    />
    <UiSegmented
      v-model="range"
      class="analytics-range"
      name="analytics-range"
      :label="t('analytics.range')"
      :options="ranges"
    />
    <ScreenState
      :loading="loading && !report"
      :error="error"
      :retry="load"
      :loading-label="t('analytics.loading')"
    >
      <div
        v-if="report"
        class="analytics-report"
        :class="{ 'analytics-report--stale': loading }"
        :aria-busy="loading"
      >
        <UiEmptyState
          v-if="report.total === 0"
          :title="t('analytics.empty_title')"
          :description="t('analytics.empty_body')"
        />
        <template v-else>
          <UiCard :title="t('analytics.per_day')">
            <p class="analytics-total">
              <strong>{{ formatNumber(report.total) }}</strong> {{ t("analytics.total") }}
            </p>
            <DailyViewsChart :days="report.days" />
            <details class="analytics-numbers">
              <summary>{{ t("analytics.as_table") }}</summary>
              <ViewsTable
                :caption="t('analytics.per_day')"
                :name-label="t('analytics.day')"
                :rows="dayRows"
              />
            </details>
          </UiCard>
          <UiCard :title="t('analytics.top_pages')">
            <ViewsTable
              :caption="t('analytics.top_pages')"
              :name-label="t('analytics.page')"
              :rows="pageRows"
            />
          </UiCard>
        </template>
      </div>
    </ScreenState>
  </UiPage>
</template>

<style scoped>
.analytics-range { max-width: 24rem; }
.analytics-report { display: grid; gap: var(--space-6); min-width: 0; }
.analytics-report--stale { opacity: 0.6; }
.analytics-total { margin: 0 0 var(--space-5); color: var(--color-text-muted); }
.analytics-total strong { color: var(--color-text); font-size: var(--text-2xl); }
.analytics-numbers { margin-top: var(--space-4); }
.analytics-numbers summary { min-height: var(--control-height-md); align-content: center; cursor: pointer; }
</style>
