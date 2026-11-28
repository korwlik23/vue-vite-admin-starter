<script setup lang="ts">
import { ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import type { PublishingRevision } from "@/modules/publishing/api/revisions.client";
import RevisionDiff from "@/modules/publishing/components/RevisionDiff.vue";
import RevisionTable from "@/modules/publishing/components/RevisionTable.vue";
import { contentEditPath } from "@/modules/publishing/content-status";
import MutationNotices from "@/shared/components/feedback/MutationNotices.vue";
import ScreenState from "@/shared/components/feedback/ScreenState.vue";
import UiButtonLink from "@/shared/components/ui/UiButtonLink.vue";
import UiEmptyState from "@/shared/components/ui/UiEmptyState.vue";
import UiPage from "@/shared/components/ui/UiPage.vue";
import UiPageHeader from "@/shared/components/ui/UiPageHeader.vue";
import { confirmAction, useMutationState } from "@/shared/composables/useMutationState";

/** Saved snapshots of one translation, newest first, with rollback. */
const props = withDefaults(defineProps<{
  contentID: string;
  contentVersion?: number | undefined;
  locale?: string;
  revisions?: readonly PublishingRevision[];
  loading?: boolean;
  error?: string;
  forbidden?: boolean;
  retry?: (() => void) | undefined;
  navigate?: ((to: string) => unknown) | undefined;
  busyRevisionID?: string;
  rollback: (revision: PublishingRevision) => Promise<unknown>;
}>(), {
  contentVersion: undefined,
  locale: "en",
  revisions: () => [],
  loading: false,
  error: "",
  forbidden: false,
  retry: undefined,
  navigate: undefined,
  busyRevisionID: "",
});

const { t } = useI18n();
const selected = ref<PublishingRevision>();
const mutation = useMutationState();

function summaryOf(revision: PublishingRevision): string {
  return revision.change_summary || t("publishing.history.no_summary");
}

async function runRollback(revision: PublishingRevision): Promise<void> {
  if (!confirmAction(t("publishing.history.confirm", { summary: summaryOf(revision) }))) return;
  const done = await mutation.run(revision.id, () => props.rollback(revision), t("publishing.history.rolled_back"));
  if (done !== undefined) props.retry?.();
}
</script>

<template>
  <UiPage>
    <UiPageHeader
      :title="t('publishing.history.title')"
      :description="t('publishing.history.page_summary')"
    >
      <template #actions>
        <UiButtonLink
          :to="contentEditPath({ content_id: contentID }, locale)"
          variant="ghost"
          size="sm"
        >
          {{ t("publishing.history.back") }}
        </UiButtonLink>
      </template>
    </UiPageHeader>
    <MutationNotices
      :notice="mutation.notice.value"
      :error="mutation.error.value"
    />
    <ScreenState
      :forbidden="forbidden"
      :loading="loading"
      :error="error"
      :retry="retry"
      :loading-label="t('publishing.history.loading')"
    >
      <UiEmptyState
        v-if="revisions.length === 0"
        :title="t('publishing.history.empty_title')"
        :description="t('publishing.history.empty_body')"
      />
      <div
        v-else
        class="history-layout"
      >
        <RevisionTable
          :revisions="revisions"
          :selected-id="selected?.id ?? ''"
          :busy-id="mutation.busy.value"
          :locked-id="busyRevisionID"
          @inspect="selected = $event"
          @rollback="runRollback"
        />
        <RevisionDiff
          v-if="selected"
          :revision="selected"
          :current-version="contentVersion"
        />
      </div>
    </ScreenState>
  </UiPage>
</template>

<style scoped>
.history-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-items: start;
  gap: var(--space-4);
}

@media (min-width: 72rem) {
  .history-layout {
    grid-template-columns: minmax(0, 1fr) 20rem;
  }
}
</style>
