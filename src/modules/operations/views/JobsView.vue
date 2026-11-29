<script setup lang="ts">
import { useI18n } from "@/i18n/i18n";
import JobEnqueueForm from "@/modules/operations/components/JobEnqueueForm.vue";
import JobsTable from "@/modules/operations/components/JobsTable.vue";
import { useJobQueue } from "@/modules/operations/composables/useJobQueue";
import type { APIClient } from "@/shared/api/client";
import MutationNotices from "@/shared/components/feedback/MutationNotices.vue";
import ScreenState from "@/shared/components/feedback/ScreenState.vue";
import { UiButton, UiCard, UiEmptyState, UiPage, UiPageHeader } from "@/shared/components/ui";

/** Durable background jobs: what is queued, what failed and why, and a way to send it back. */
const props = defineProps<{ client: APIClient }>();

const { t } = useI18n();
const queue = useJobQueue(props.client);
const { jobs, loading, error, mutation } = queue;
</script>

<template>
  <UiPage>
    <UiPageHeader
      :title="t('jobs.title')"
      :description="t('jobs.summary')"
    >
      <template #actions>
        <UiButton
          type="button"
          variant="secondary"
          :disabled="loading"
          @click="queue.load"
        >
          {{ t("jobs.refresh") }}
        </UiButton>
      </template>
    </UiPageHeader>
    <MutationNotices
      :notice="mutation.notice.value"
      :error="mutation.error.value"
    />
    <div class="jobs-layout">
      <ScreenState
        :loading="loading"
        :error="error"
        :retry="queue.load"
        :loading-label="t('jobs.loading')"
      >
        <UiCard :title="t('jobs.list.title')">
          <UiEmptyState
            v-if="jobs.length === 0"
            :title="t('jobs.empty_title')"
            :description="t('jobs.empty_body')"
          />
          <JobsTable
            v-else
            :jobs="jobs"
            :busy="mutation.busy.value"
            @retry="queue.retry"
          />
        </UiCard>
      </ScreenState>
      <JobEnqueueForm
        :busy="mutation.busy.value === 'new'"
        :submit="queue.enqueue"
      />
    </div>
  </UiPage>
</template>

<style scoped>
.jobs-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(17rem, 22rem);
  align-items: start;
  gap: var(--space-4);
}
@media (max-width: 64rem) {
  .jobs-layout { grid-template-columns: minmax(0, 1fr); }
}
</style>
