<script setup lang="ts">
import { useI18n } from "@/i18n/i18n";
import type { Webhook } from "@/modules/webhooks/api/webhooks.client";
import { UiBadge, UiButton } from "@/shared/components/ui";

/** One webhook with its state and, for people who may manage it, its actions. */
const props = defineProps<{ webhook: Webhook; canManage: boolean; busy: boolean; logOpen: boolean }>();
const emit = defineEmits<{ edit: []; test: []; rotate: []; remove: []; toggleLog: [] }>();
const { t } = useI18n();
</script>

<template>
  <div class="webhook-row">
    <p v-if="props.webhook.description">
      {{ props.webhook.description }}
    </p>
    <div class="webhook-line">
      <UiBadge :variant="props.webhook.enabled ? 'success' : 'neutral'">
        {{ props.webhook.enabled ? t("webhooks.status.on") : t("webhooks.status.off") }}
      </UiBadge>
      <span class="mono">{{ props.webhook.event_types.join(", ") }}</span>
    </div>
    <p
      v-if="props.webhook.auto_disabled_at"
      role="status"
    >
      {{ t("webhooks.auto_disabled") }}
    </p>
    <div class="webhook-line">
      <UiButton
        type="button"
        variant="secondary"
        size="sm"
        :aria-expanded="props.logOpen"
        :aria-label="t(props.logOpen ? 'webhooks.hide_log_of' : 'webhooks.show_log_of', { url: props.webhook.url })"
        @click="emit('toggleLog')"
      >
        {{ props.logOpen ? t("webhooks.hide_log") : t("webhooks.show_log") }}
      </UiButton>
      <template v-if="props.canManage">
        <UiButton
          v-if="props.webhook.enabled"
          type="button"
          variant="secondary"
          size="sm"
          :loading="props.busy"
          :aria-label="t('webhooks.test_of', { url: props.webhook.url })"
          @click="emit('test')"
        >
          {{ t("webhooks.test") }}
        </UiButton>
        <UiButton
          type="button"
          variant="secondary"
          size="sm"
          :aria-label="t('webhooks.edit_of', { url: props.webhook.url })"
          @click="emit('edit')"
        >
          {{ t("webhooks.edit") }}
        </UiButton>
        <UiButton
          type="button"
          variant="secondary"
          size="sm"
          :loading="props.busy"
          :aria-label="t('webhooks.rotate_of', { url: props.webhook.url })"
          @click="emit('rotate')"
        >
          {{ t("webhooks.rotate") }}
        </UiButton>
        <UiButton
          type="button"
          variant="danger-quiet"
          size="sm"
          :loading="props.busy"
          :aria-label="t('webhooks.delete_of', { url: props.webhook.url })"
          @click="emit('remove')"
        >
          {{ t("webhooks.delete") }}
        </UiButton>
      </template>
    </div>
  </div>
</template>

<style scoped>
.webhook-row {
  display: grid;
  gap: var(--space-3);
}
.webhook-line {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
}
</style>
