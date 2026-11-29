<script setup lang="ts">
import { computed, onMounted, ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import { listEnabledModules } from "@/modules/operations/api/modules.client";
import type { APIClient } from "@/shared/api/client";
import { safeError } from "@/shared/api/errors";
import ScreenState from "@/shared/components/feedback/ScreenState.vue";
import { UiBadge, UiCard, UiEmptyState, UiPage, UiPageHeader, UiTableFrame } from "@/shared/components/ui";

/** Read-only view of which modules this installation runs; they are switched in deployment config. */
const props = defineProps<{ client: APIClient }>();

const { t, formatNumber } = useI18n();
const modules = ref<Awaited<ReturnType<typeof listEnabledModules>>>([]);
const loading = ref(true);
const error = ref("");
const enabledCount = computed(() => modules.value.filter((module) => module.enabled).length);

onMounted(() => void load());

async function load(): Promise<void> {
  loading.value = true;
  error.value = "";
  try {
    modules.value = [...await listEnabledModules(props.client)].sort((left, right) => left.id.localeCompare(right.id));
  } catch (cause) {
    error.value = safeError(cause).message;
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <UiPage class="modules-page">
    <UiPageHeader
      :title="t('modules.title')"
      :description="t('modules.summary')"
    />
    <ScreenState
      :loading="loading"
      :error="error"
      :retry="load"
      :loading-label="t('modules.loading')"
    >
      <UiEmptyState
        v-if="modules.length === 0"
        :title="t('modules.empty_title')"
        :description="t('modules.empty_body')"
      />
      <UiCard
        v-else
        :title="t('modules.list.title')"
        :description="t('modules.list.description', { on: formatNumber(enabledCount), total: formatNumber(modules.length) })"
      >
        <UiTableFrame>
          <table class="modules-table">
            <caption class="sr-only">
              {{ t("modules.caption") }}
            </caption>
            <thead>
              <tr>
                <th scope="col">
                  {{ t("modules.field.module") }}
                </th>
                <th scope="col">
                  {{ t("modules.field.state") }}
                </th>
                <th
                  scope="col"
                  class="numeric"
                >
                  {{ t("modules.field.revision") }}
                </th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="module in modules"
                :key="module.id"
              >
                <th
                  scope="row"
                  class="mono"
                >
                  {{ module.id }}
                </th>
                <td>
                  <UiBadge :variant="module.enabled ? 'success' : 'neutral'">
                    {{ module.enabled ? t("modules.state.on") : t("modules.state.off") }}
                  </UiBadge>
                </td>
                <td class="numeric">
                  {{ formatNumber(module.reconcile_revision) }}
                </td>
              </tr>
            </tbody>
          </table>
        </UiTableFrame>
      </UiCard>
    </ScreenState>
  </UiPage>
</template>

<style scoped>
.modules-page { max-width: var(--content-reading); }
.modules-table th[scope="row"] { font-size: var(--text-sm); font-weight: 500; text-align: start; }
.modules-table th[scope="row"], .modules-table td { vertical-align: middle; }
.numeric { text-align: end; font-variant-numeric: tabular-nums; }
</style>
