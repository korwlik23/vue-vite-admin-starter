<script setup lang="ts">
import { RouterLink } from "vue-router";

import { useI18n } from "@/i18n/i18n";
import type { PublishingContentListItem } from "@/modules/publishing/api/content.client";
import type { WorkflowRequest } from "@/modules/publishing/api/workflow.client";
import PublishingTabs from "@/modules/publishing/components/PublishingTabs.vue";
import WorkflowActions from "@/modules/publishing/components/WorkflowActions.vue";
import { contentEditPath } from "@/modules/publishing/content-status";
import MutationNotices from "@/shared/components/feedback/MutationNotices.vue";
import ScreenState from "@/shared/components/feedback/ScreenState.vue";
import UiBadge from "@/shared/components/ui/UiBadge.vue";
import UiEmptyState from "@/shared/components/ui/UiEmptyState.vue";
import UiPage from "@/shared/components/ui/UiPage.vue";
import UiPageHeader from "@/shared/components/ui/UiPageHeader.vue";
import { useMutationState } from "@/shared/composables/useMutationState";

/** Content waiting for a reviewer. The server decides who may approve or publish; the screen only offers. */
const props = withDefaults(defineProps<{
  items?: readonly PublishingContentListItem[];
  locale?: string;
  loading?: boolean;
  error?: string;
  forbidden?: boolean;
  retry?: (() => void) | undefined;
  navigate?: ((to: string) => unknown) | undefined;
  busyContentID?: string;
  transition: (input: { contentID: string; input: WorkflowRequest }) => Promise<unknown>;
}>(), {
  items: () => [],
  locale: "en",
  loading: false,
  error: "",
  forbidden: false,
  retry: undefined,
  navigate: undefined,
  busyContentID: "",
});

const { t } = useI18n();
const mutation = useMutationState();

async function runTransition(item: PublishingContentListItem, action: WorkflowRequest["action"]): Promise<void> {
  const done = await mutation.run(item.content_id, () => props.transition({
    contentID: item.content_id,
    input: {
      action,
      translation_id: item.translation_id,
      locale_id: item.locale_id,
      // The workflow guards the translation row, so its version is the one to send.
      expected_version: item.translation_version,
    },
  }), t("publishing.review.updated", { title: item.title }));
  // The item has left (or moved within) the queue; reload so the next action uses the new version.
  if (done !== undefined) props.retry?.();
}
</script>

<template>
  <UiPage>
    <UiPageHeader
      :title="t('publishing.review.title')"
      :description="t('publishing.review.summary')"
    />
    <PublishingTabs />
    <MutationNotices
      :notice="mutation.notice.value"
      :error="mutation.error.value"
    />
    <ScreenState
      :forbidden="forbidden"
      :loading="loading"
      :error="error"
      :retry="retry"
      :loading-label="t('publishing.review.loading')"
    >
      <UiEmptyState
        v-if="items.length === 0"
        :title="t('publishing.review.empty_title')"
        :description="t('publishing.review.empty_body')"
      />
      <ul
        v-else
        class="review-list"
      >
        <li
          v-for="item in items"
          :key="item.content_id"
          class="review-item"
        >
          <div class="review-item__copy">
            <div class="review-item__meta">
              <UiBadge variant="warning">
                {{ t(`publishing.status.${item.translation_status}`) }}
              </UiBadge>
              <span class="muted">{{ t(`publishing.kind.${item.kind}`) }} · v{{ item.content_version }}</span>
            </div>
            <h2>
              <RouterLink :to="contentEditPath(item, locale)">
                {{ item.title }}
              </RouterLink>
            </h2>
            <p class="mono muted">
              {{ item.path }}
            </p>
          </div>
          <WorkflowActions
            :actions="['approve', 'publish', 'schedule', 'archive']"
            :disabled="mutation.busy.value === item.content_id || busyContentID === item.content_id"
            :label-prefix="item.title"
            @action="runTransition(item, $event)"
          />
        </li>
      </ul>
    </ScreenState>
  </UiPage>
</template>

<style scoped>
.review-list {
  display: grid;
  margin: 0;
  padding: 0;
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  list-style: none;
}

.review-item {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: start;
  gap: var(--space-4);
  padding: var(--space-4) var(--space-5);
  border-bottom: 1px solid var(--color-border);
}

.review-item:last-child {
  border-bottom: 0;
}

.review-item__copy {
  display: grid;
  gap: var(--space-1);
  min-width: 0;
}

.review-item__meta {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--text-xs);
}

.review-item h2 {
  margin: var(--space-1) 0 0;
  font-size: var(--text-md);
}

.review-item h2 a {
  color: var(--color-text);
  text-decoration: none;
}

.review-item h2 a:hover {
  color: var(--color-action);
}

.review-item p {
  margin: 0;
  overflow-wrap: anywhere;
}

@media (max-width: 48rem) {
  .review-item {
    grid-template-columns: 1fr;
  }
}
</style>
