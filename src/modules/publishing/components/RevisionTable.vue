<script setup lang="ts">
import { useI18n } from "@/i18n/i18n";
import type { PublishingRevision } from "@/modules/publishing/api/revisions.client";
import UiButton from "@/shared/components/ui/UiButton.vue";
import UiTableFrame from "@/shared/components/ui/UiTableFrame.vue";

/** Saved revisions of one translation. `busyId` is the rollback in flight; `lockedId` one the parent has frozen. */
withDefaults(defineProps<{
  revisions: readonly PublishingRevision[];
  selectedId?: string;
  busyId?: string;
  lockedId?: string;
  previewable?: boolean;
}>(), { selectedId: "", busyId: "", lockedId: "", previewable: false });

const emit = defineEmits<{ inspect: [revision: PublishingRevision]; preview: [revision: PublishingRevision]; rollback: [revision: PublishingRevision] }>();

const { t, formatDate } = useI18n();

function summaryOf(revision: PublishingRevision): string {
  return revision.change_summary || t("publishing.history.no_summary");
}
</script>

<template>
  <UiTableFrame stack>
    <table class="history-table">
      <caption class="sr-only">
        {{ t("publishing.history.title") }}
      </caption>
      <thead>
        <tr>
          <th scope="col">
            {{ t("publishing.history.created") }}
          </th>
          <th scope="col">
            {{ t("publishing.history.summary") }}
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
          v-for="revision in revisions"
          :key="revision.id"
          :class="{ 'history-table__row--selected': selectedId === revision.id }"
        >
          <td>
            <time :datetime="revision.created_at">{{ formatDate(revision.created_at, { dateStyle: "medium", timeStyle: "short" }) }}</time>
          </td>
          <th scope="row">
            {{ summaryOf(revision) }}
          </th>
          <td class="mono">
            v{{ revision.source_version }}
          </td>
          <td
            class="history-table__actions"
            data-stack="actions"
          >
            <UiButton
              variant="ghost"
              size="sm"
              type="button"
              @click="emit('inspect', revision)"
            >
              {{ t("publishing.history.inspect") }}
            </UiButton>
            <UiButton
              v-if="previewable"
              variant="ghost"
              size="sm"
              type="button"
              :aria-label="t('publishing.history.preview_of', { version: revision.source_version })"
              :disabled="busyId !== ''"
              @click="emit('preview', revision)"
            >
              {{ t("publishing.history.preview") }}
            </UiButton>
            <UiButton
              variant="secondary"
              size="sm"
              type="button"
              :aria-label="t('publishing.history.rollback_of', { summary: revision.change_summary || revision.id })"
              :loading="busyId === revision.id"
              :loading-label="t('publishing.history.rolling_back')"
              :disabled="lockedId === revision.id"
              @click="emit('rollback', revision)"
            >
              {{ t("publishing.history.rollback") }}
            </UiButton>
          </td>
        </tr>
      </tbody>
    </table>
  </UiTableFrame>
</template>

<style scoped>
.history-table th[scope="row"] {
  vertical-align: middle;
  color: var(--color-text);
  font-size: var(--text-sm);
  font-weight: 600;
  text-transform: none;
}

.history-table td {
  font-size: var(--text-sm);
  vertical-align: middle;
}

.history-table__row--selected {
  background: var(--color-action-soft);
}

.history-table__actions {
  display: flex;
  justify-content: flex-end;
  gap: var(--space-2);
}
</style>
