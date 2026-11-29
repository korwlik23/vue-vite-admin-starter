<script setup lang="ts">
import { useI18n } from "@/i18n/i18n";
import type { OperationJob } from "@/modules/operations/api/jobs.client";
import { UiBadge, UiButton, UiTableFrame } from "@/shared/components/ui";

defineProps<{ jobs: OperationJob[]; busy: string }>();
defineEmits<{ retry: [job: OperationJob] }>();

const { t, formatDate, formatNumber } = useI18n();
const stateVariant = { queued: "info", running: "warning", failed: "danger", done: "success" } as const;
const dateTime: Intl.DateTimeFormatOptions = { dateStyle: "medium", timeStyle: "short" };
</script>

<template>
  <UiTableFrame stack>
    <table class="jobs-table">
      <caption class="sr-only">
        {{ t("jobs.list.caption") }}
      </caption>
      <thead>
        <tr>
          <th scope="col">
            {{ t("jobs.field.job") }}
          </th>
          <th scope="col">
            {{ t("jobs.field.state") }}
          </th>
          <th
            scope="col"
            class="numeric"
          >
            {{ t("jobs.field.attempts") }}
          </th>
          <th scope="col">
            {{ t("jobs.field.updated") }}
          </th>
          <th scope="col">
            <span class="sr-only">{{ t("jobs.field.actions") }}</span>
          </th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="job in jobs"
          :key="job.id"
        >
          <th scope="row">
            <span class="job-name">
              <span class="mono">{{ job.name }}</span>
              <span
                v-if="job.last_error"
                class="job-error"
              >{{ job.last_error }}</span>
            </span>
          </th>
          <td>
            <UiBadge :variant="stateVariant[job.state] ?? 'neutral'">
              {{ t(`jobs.state.${job.state}`) }}
            </UiBadge>
          </td>
          <td class="numeric">
            {{ formatNumber(job.attempts) }}
          </td>
          <td class="nowrap">
            <time :datetime="job.updated_at">{{ formatDate(job.updated_at, dateTime) }}</time>
          </td>
          <td
            class="row-action"
            data-stack="actions"
          >
            <UiButton
              v-if="job.state === 'failed'"
              type="button"
              variant="secondary"
              size="sm"
              :loading="busy === job.id"
              :loading-label="t('jobs.retry')"
              :disabled="busy !== ''"
              :aria-label="t('jobs.retry_of', { name: job.name })"
              @click="$emit('retry', job)"
            >
              {{ t("jobs.retry") }}
            </UiButton>
          </td>
        </tr>
      </tbody>
    </table>
  </UiTableFrame>
</template>

<style scoped>
.jobs-table th[scope="row"], .jobs-table td { vertical-align: middle; }
.jobs-table th[scope="row"] { font-size: var(--text-sm); font-weight: 500; text-align: start; }
.job-name { display: grid; gap: var(--space-1); }
.job-error { color: var(--color-danger); font-size: var(--text-xs); font-weight: 400; overflow-wrap: anywhere; }
.numeric { text-align: end; font-variant-numeric: tabular-nums; }
.nowrap { white-space: nowrap; }
.row-action { width: 1%; white-space: nowrap; text-align: end; }
</style>
