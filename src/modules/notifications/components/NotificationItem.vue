<script setup lang="ts">
import { useI18n } from "@/i18n/i18n";
import type { Notification } from "@/modules/notifications/api/notifications.client";
import UiButton from "@/shared/components/ui/UiButton.vue";

/** One inbox entry. Unread ones carry a dot, a bolder title and the "mark as read" action. */
defineProps<{ item: Notification; disabled: boolean }>();
defineEmits<{ read: [] }>();

const { t, formatDate } = useI18n();
</script>

<template>
  <li :class="['inbox-item', { 'inbox-item--unread': !item.read_at }]">
    <span
      class="inbox-item__dot"
      aria-hidden="true"
    />
    <div class="inbox-item__copy">
      <h2>
        {{ item.title }}
        <span
          v-if="!item.read_at"
          class="sr-only"
        >({{ t("notifications.unread") }})</span>
      </h2>
      <p>{{ item.body }}</p>
      <time :datetime="item.created_at">{{ formatDate(item.created_at, { dateStyle: "medium", timeStyle: "short" }) }}</time>
    </div>
    <UiButton
      v-if="!item.read_at"
      size="sm"
      variant="ghost"
      :aria-label="t('notifications.mark_read_of', { title: item.title })"
      :disabled="disabled"
      @click="$emit('read')"
    >
      {{ t("notifications.mark_read") }}
    </UiButton>
  </li>
</template>

<style scoped>
.inbox-item {
  display: grid;
  grid-template-columns: var(--space-2) minmax(0, 1fr) auto;
  align-items: start;
  gap: var(--space-3);
  padding: var(--space-4) var(--space-5);
}

.inbox-item + .inbox-item {
  border-top: 1px solid var(--color-border);
}

.inbox-item__dot {
  width: var(--space-2);
  height: var(--space-2);
  margin-top: var(--space-2);
  border-radius: var(--radius-pill);
}

.inbox-item--unread .inbox-item__dot {
  background: var(--color-action);
}

.inbox-item__copy {
  display: grid;
  gap: var(--space-1);
  min-width: 0;
}

.inbox-item__copy h2 {
  margin: 0;
  color: var(--color-text);
  font-size: var(--text-sm);
  font-weight: 600;
}

.inbox-item--unread .inbox-item__copy h2 {
  font-weight: 750;
}

.inbox-item__copy p {
  margin: 0;
  color: var(--color-text-muted);
  font-size: var(--text-sm);
  line-height: var(--line-normal);
}

.inbox-item__copy time {
  color: var(--color-text-subtle);
  font-size: var(--text-xs);
}
</style>
