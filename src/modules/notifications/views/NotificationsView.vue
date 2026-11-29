<script setup lang="ts">
import { computed, onMounted, ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import {
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  type Notification,
} from "@/modules/notifications/api/notifications.client";
import type { APIClient } from "@/shared/api/client";
import { safeError } from "@/shared/api/errors";
import NotificationItem from "@/modules/notifications/components/NotificationItem.vue";
import MutationNotices from "@/shared/components/feedback/MutationNotices.vue";
import ScreenState from "@/shared/components/feedback/ScreenState.vue";
import UiBadge from "@/shared/components/ui/UiBadge.vue";
import UiButton from "@/shared/components/ui/UiButton.vue";
import UiEmptyState from "@/shared/components/ui/UiEmptyState.vue";
import UiPage from "@/shared/components/ui/UiPage.vue";
import UiPageHeader from "@/shared/components/ui/UiPageHeader.vue";
import { useMutationState } from "@/shared/composables/useMutationState";

/** The signed-in person's inbox, newest first. */
const props = defineProps<{ client: APIClient }>();

const { t } = useI18n();
const items = ref<Notification[]>([]);
const loading = ref(true);
const error = ref("");
const mutation = useMutationState();
const unread = computed(() => items.value.filter((item) => !item.read_at).length);

onMounted(() => void load());

async function load(): Promise<void> {
  loading.value = true;
  error.value = "";
  try {
    items.value = await listNotifications(props.client);
  } catch (cause) {
    error.value = safeError(cause).message;
  } finally {
    loading.value = false;
  }
}

function markLocally(ids: ReadonlySet<string> | "all"): void {
  const now = new Date().toISOString();
  items.value = items.value.map((item) => (ids === "all" || ids.has(item.id)) && !item.read_at ? { ...item, read_at: now } : item);
}

async function read(item: Notification): Promise<void> {
  const done = await mutation.run(item.id, async () => {
    await markNotificationRead(props.client, item.id);
    return true;
  }, "");
  if (done) markLocally(new Set([item.id]));
}

async function readAll(): Promise<void> {
  const done = await mutation.run("all", async () => {
    await markAllNotificationsRead(props.client);
    return true;
  }, "");
  if (done) markLocally("all");
}
</script>

<template>
  <UiPage class="inbox-page">
    <UiPageHeader
      :title="t('notifications.title')"
      :description="t('notifications.summary')"
    >
      <template
        v-if="unread > 0"
        #actions
      >
        <UiBadge variant="info">
          {{ t("notifications.unread_count", { count: unread }) }}
        </UiBadge>
        <UiButton
          variant="secondary"
          :loading="mutation.busy.value === 'all'"
          :loading-label="t('common.actions.saving')"
          :disabled="mutation.busy.value !== ''"
          @click="readAll"
        >
          {{ t("notifications.mark_all") }}
        </UiButton>
      </template>
    </UiPageHeader>
    <MutationNotices :error="mutation.error.value" />
    <ScreenState
      :loading="loading"
      :error="error"
      :retry="load"
      :loading-label="t('notifications.loading')"
    >
      <UiEmptyState
        v-if="items.length === 0"
        :title="t('notifications.empty_title')"
        :description="t('notifications.empty_body')"
      />
      <ul
        v-else
        class="inbox"
        :aria-label="t('notifications.list_label')"
      >
        <NotificationItem
          v-for="item in items"
          :key="item.id"
          :item="item"
          :disabled="mutation.busy.value !== ''"
          @read="read(item)"
        />
      </ul>
    </ScreenState>
  </UiPage>
</template>

<style scoped>
.inbox-page {
  max-width: var(--content-reading);
}

.inbox {
  margin: 0;
  padding: 0;
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  list-style: none;
}
</style>
