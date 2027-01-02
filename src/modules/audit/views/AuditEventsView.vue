<script setup lang="ts">
import { useI18n } from "@/i18n/i18n";
import AuditEventsTable from "@/modules/audit/components/AuditEventsTable.vue";
import { useAuditLog } from "@/modules/audit/composables/useAuditLog";
import type { APIClient } from "@/shared/api/client";
import ScreenState from "@/shared/components/feedback/ScreenState.vue";
import { UiAlert, UiButton, UiEmptyState, UiField, UiPage, UiPageHeader, UiSearchInput } from "@/shared/components/ui";

/** Append-only security history, filtered by action or user, paged with the API's cursor. */
const props = defineProps<{ client: APIClient }>();

const { t, formatNumber } = useI18n();
const log = useAuditLog(props.client);
const { events, filter, nextCursor, loading, loadingMore, error, moreError } = log;
</script>

<template>
  <UiPage>
    <UiPageHeader
      :title="t('audit.title')"
      :description="t('audit.summary')"
    />
    <form
      class="audit-filter"
      :aria-label="t('audit.filter.label')"
      @submit.prevent="log.apply"
    >
      <UiField
        id="audit-action"
        :label="t('audit.field.action')"
      >
        <UiSearchInput
          id="audit-action"
          v-model="filter.action"
          class="mono"
          :label="t('audit.field.action')"
          autocomplete="off"
          placeholder="authorization.role.updated"
        />
      </UiField>
      <UiField
        id="audit-actor"
        :label="t('audit.field.actor')"
      >
        <UiSearchInput
          id="audit-actor"
          v-model="filter.actorID"
          class="mono"
          :label="t('audit.field.actor')"
          autocomplete="off"
        />
      </UiField>
      <UiButton
        type="submit"
        variant="secondary"
        :disabled="loading"
      >
        {{ t("audit.filter.submit") }}
      </UiButton>
    </form>
    <ScreenState
      :loading="loading"
      :error="error"
      :retry="log.apply"
      :loading-label="t('audit.loading')"
    >
      <UiEmptyState
        v-if="events.length === 0"
        :title="t('audit.empty_title')"
        :description="t('audit.empty_body')"
      />
      <template v-else>
        <AuditEventsTable :events="events" />
        <UiAlert
          v-if="moreError"
          variant="danger"
        >
          {{ moreError }}
        </UiAlert>
        <div class="audit-footer">
          <span class="muted">{{ t("audit.count", { count: formatNumber(events.length) }) }}</span>
          <UiButton
            v-if="nextCursor"
            type="button"
            variant="secondary"
            :loading="loadingMore"
            :loading-label="t('audit.more')"
            @click="log.loadMore"
          >
            {{ t("audit.more") }}
          </UiButton>
        </div>
      </template>
    </ScreenState>
  </UiPage>
</template>

<style scoped>
.audit-filter {
  display: grid;
  grid-template-columns: minmax(0, 18rem) minmax(0, 18rem) auto;
  justify-content: start;
  align-items: end;
  gap: var(--space-3);
}
.audit-footer { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-3); font-size: var(--text-sm); }
@media (max-width: 40rem) {
  .audit-filter { grid-template-columns: minmax(0, 1fr); }
  .audit-filter > :last-child { justify-self: start; }
}
</style>
