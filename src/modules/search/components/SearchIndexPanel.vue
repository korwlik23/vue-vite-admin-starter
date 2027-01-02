<script setup lang="ts">
import { onMounted, ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import { getSearchIndex, rebuildSearchIndex, type SearchIndexStatus } from "@/modules/search/api/search.client";
import type { APIClient } from "@/shared/api/client";
import { safeError } from "@/shared/api/errors";
import MutationNotices from "@/shared/components/feedback/MutationNotices.vue";
import ScreenState from "@/shared/components/feedback/ScreenState.vue";
import { UiButton, UiCard } from "@/shared/components/ui";
import { askConfirm } from "@/shared/composables/useConfirm";
import { useMutationState } from "@/shared/composables/useMutationState";

/** How much content is searchable, for all accounts and languages together. */
const props = defineProps<{ client: APIClient; canManage: boolean }>();

const { t, formatDate } = useI18n();
const status = ref<SearchIndexStatus>();
const loading = ref(true);
const error = ref("");
const mutation = useMutationState();

onMounted(() => void load());

async function load(): Promise<void> {
  loading.value = true;
  error.value = "";
  try {
    status.value = await getSearchIndex(props.client);
  } catch (cause) {
    error.value = safeError(cause).message;
  } finally {
    loading.value = false;
  }
}

async function rebuild(): Promise<void> {
  if (!(await askConfirm({
    title: t("search.index.rebuild_confirm"),
    description: t("search.index.rebuild_confirm_text"),
    confirmLabel: t("search.index.rebuild"),
  }))) return;
  const started = await mutation.run("rebuild", () => rebuildSearchIndex(props.client), t("search.index.rebuild_started"));
  if (started) status.value = started;
}
</script>

<template>
  <UiCard
    :title="t('search.index.title')"
    data-testid="search-index"
  >
    <MutationNotices
      :notice="mutation.notice.value"
      :error="mutation.error.value"
    />
    <ScreenState
      :loading="loading"
      :error="error"
      :retry="load"
      :loading-label="t('search.index.loading')"
    >
      <div
        v-if="status"
        class="search-index"
      >
        <p>{{ t("search.index.progress", { indexed: status.indexed, total: status.translations }) }}</p>
        <p
          v-if="status.indexed < status.translations"
          class="muted"
        >
          {{ t("search.index.working") }}
        </p>
        <p
          v-if="status.last_indexed_at"
          class="muted"
        >
          {{ t("search.index.last", { time: formatDate(status.last_indexed_at, { dateStyle: "medium", timeStyle: "short" }) }) }}
        </p>
        <div class="search-index__actions">
          <UiButton
            type="button"
            variant="secondary"
            size="sm"
            @click="load"
          >
            {{ t("search.index.refresh") }}
          </UiButton>
          <UiButton
            v-if="props.canManage"
            type="button"
            variant="secondary"
            size="sm"
            data-testid="search-rebuild"
            :loading="mutation.busy.value === 'rebuild'"
            @click="rebuild"
          >
            {{ t("search.index.rebuild") }}
          </UiButton>
        </div>
      </div>
    </ScreenState>
  </UiCard>
</template>

<style scoped>
.search-index {
  display: grid;
  gap: var(--space-2);
}
.search-index__actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}
</style>
