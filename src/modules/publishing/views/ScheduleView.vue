<script setup lang="ts">
import { computed, reactive } from "vue";

import { useI18n } from "@/i18n/i18n";
import type { PublishingContentListItem } from "@/modules/publishing/api/content.client";
import type { PublishingSchedule, ScheduleRequest } from "@/modules/publishing/api/schedules.client";
import PublishingTabs from "@/modules/publishing/components/PublishingTabs.vue";
import ScheduleForm, { type ScheduleDraft } from "@/modules/publishing/components/ScheduleForm.vue";
import ScheduleStateBadge from "@/modules/publishing/components/ScheduleStateBadge.vue";
import MutationNotices from "@/shared/components/feedback/MutationNotices.vue";
import ScreenState from "@/shared/components/feedback/ScreenState.vue";
import UiButton from "@/shared/components/ui/UiButton.vue";
import UiEmptyState from "@/shared/components/ui/UiEmptyState.vue";
import UiPage from "@/shared/components/ui/UiPage.vue";
import UiPageHeader from "@/shared/components/ui/UiPageHeader.vue";
import UiTableFrame from "@/shared/components/ui/UiTableFrame.vue";
import { askConfirm } from "@/shared/composables/useConfirm";
import { useMutationState } from "@/shared/composables/useMutationState";

/** Publish and unpublish times, queued ahead. Each request carries an idempotency key so a retry cannot double-book. */
const props = withDefaults(defineProps<{
  schedules?: readonly PublishingSchedule[];
  content?: readonly PublishingContentListItem[];
  loading?: boolean;
  error?: string;
  forbidden?: boolean;
  retry?: (() => void) | undefined;
  navigate?: ((to: string) => unknown) | undefined;
  createSchedule: (input: ScheduleRequest) => Promise<PublishingSchedule>;
  cancelSchedule: (scheduleID: string) => Promise<void>;
}>(), {
  schedules: () => [],
  content: () => [],
  loading: false,
  error: "",
  forbidden: false,
  retry: undefined,
  navigate: undefined,
});

const { t, formatDate } = useI18n();
const mutation = useMutationState();
const form = reactive<ScheduleDraft>({ translation_id: "", publish_at: "", unpublish_at: "" });
const titles = computed(() => new Map(props.content.map((item) => [item.translation_id, item.title])));
// The scheduler only runs a translation still marked "scheduled" at the version it was booked against.
const schedulable = computed(() => props.content.filter((item) => item.translation_status === "scheduled"));
let pendingKey = "";

async function create(): Promise<void> {
  if (!form.translation_id.trim() || !form.publish_at) {
    mutation.error.value = t("publishing.schedules.required");
    return;
  }
  // Same key until the request succeeds, so a retried submit is recognised by the server as the same schedule.
  pendingKey ||= globalThis.crypto?.randomUUID?.() ?? `schedule-${Date.now()}`;
  const input: ScheduleRequest = {
    translation_id: form.translation_id.trim(),
    publish_at: new Date(form.publish_at).toISOString(),
    expected_version: props.content.find((item) => item.translation_id === form.translation_id)?.translation_version ?? 1,
    idempotency_key: pendingKey,
    ...(form.unpublish_at ? { unpublish_at: new Date(form.unpublish_at).toISOString() } : {}),
  };
  const done = await mutation.run("new", () => props.createSchedule(input), t("publishing.schedules.created"));
  if (done === undefined) return;
  pendingKey = "";
  Object.assign(form, { translation_id: "", publish_at: "", unpublish_at: "" });
  props.retry?.();
}

async function cancel(schedule: PublishingSchedule): Promise<void> {
  const question = schedule.phase === "unpublish" ? "publishing.schedules.confirm_cancel_takedown" : "publishing.schedules.confirm_cancel";
  const accepted = await askConfirm({
    title: t(question), description: t(`${question}_text`), destructive: true,
    confirmLabel: t(`${question}_action`), cancelLabel: t("ui.go_back"),
  });
  if (!accepted) return;
  const done = await mutation.run(schedule.id, async () => { await props.cancelSchedule(schedule.id); return true; }, t("publishing.schedules.canceled"));
  if (done !== undefined) props.retry?.();
}

function when(value: string | undefined): string {
  return value ? formatDate(value, { dateStyle: "medium", timeStyle: "short" }) : "—";
}
</script>

<template>
  <UiPage>
    <UiPageHeader
      :title="t('publishing.schedules.title')"
      :description="t('publishing.schedules.summary')"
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
      :loading-label="t('publishing.schedules.loading')"
    >
      <ScheduleForm
        :model-value="form"
        :content="schedulable"
        :disabled="mutation.busy.value === 'new'"
        @update:model-value="Object.assign(form, $event)"
        @submit="create"
      />
      <UiEmptyState
        v-if="schedules.length === 0"
        :title="t('publishing.schedules.empty_title')"
        :description="t('publishing.schedules.empty_body')"
      />
      <UiTableFrame
        v-else
        stack
      >
        <table class="schedule-table">
          <caption class="sr-only">
            {{ t("publishing.schedules.title") }}
          </caption>
          <thead>
            <tr>
              <th scope="col">
                {{ t("publishing.schedules.content") }}
              </th>
              <th scope="col">
                {{ t("publishing.schedules.publish_at") }}
              </th>
              <th scope="col">
                {{ t("publishing.schedules.unpublish_at") }}
              </th>
              <th scope="col">
                {{ t("publishing.field.status") }}
              </th>
              <th scope="col">
                <span class="sr-only">{{ t("publishing.list.actions") }}</span>
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="schedule in schedules"
              :key="schedule.id"
            >
              <th scope="row">
                {{ titles.get(schedule.translation_id) ?? schedule.translation_id }}
              </th>
              <td>
                <time :datetime="schedule.publish_at">{{ when(schedule.publish_at) }}</time>
              </td>
              <td>{{ when(schedule.unpublish_at) }}</td>
              <td>
                <ScheduleStateBadge :schedule="schedule" />
              </td>
              <td
                class="schedule-table__actions"
                data-stack="actions"
              >
                <UiButton
                  v-if="schedule.state === 'pending'"
                  variant="danger-quiet"
                  size="sm"
                  type="button"
                  :loading="mutation.busy.value === schedule.id"
                  :loading-label="t('common.actions.saving')"
                  @click="cancel(schedule)"
                >
                  {{ t("publishing.schedules.cancel") }}
                </UiButton>
              </td>
            </tr>
          </tbody>
        </table>
      </UiTableFrame>
    </ScreenState>
  </UiPage>
</template>

<style scoped>
.schedule-table th[scope="row"] {
  vertical-align: middle;
  color: var(--color-text);
  font-size: var(--text-sm);
  font-weight: 600;
  text-transform: none;
  overflow-wrap: anywhere;
}

.schedule-table td {
  font-size: var(--text-sm);
  vertical-align: middle;
}

.schedule-table__actions {
  text-align: end;
}
</style>
