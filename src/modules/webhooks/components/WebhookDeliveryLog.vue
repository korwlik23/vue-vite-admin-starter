<script setup lang="ts">
import { onMounted, ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import { listWebhookDeliveries, type Webhook, type WebhookDelivery } from "@/modules/webhooks/api/webhooks.client";
import type { APIClient } from "@/shared/api/client";
import { safeError } from "@/shared/api/errors";
import ScreenState from "@/shared/components/feedback/ScreenState.vue";
import { UiBadge, UiButton } from "@/shared/components/ui";

/** The newest deliveries of one webhook. Responses come from outside, so they stay plain text. */
const props = defineProps<{ client: APIClient; webhook: Webhook }>();

const { t } = useI18n();
const deliveries = ref<WebhookDelivery[]>([]);
const loading = ref(true);
const error = ref("");

onMounted(() => void load());

async function load(): Promise<void> {
  loading.value = true;
  error.value = "";
  try {
    deliveries.value = await listWebhookDeliveries(props.client, props.webhook.id);
  } catch (cause) {
    error.value = safeError(cause).message;
  } finally {
    loading.value = false;
  }
}

function state(delivery: WebhookDelivery): string {
  if (delivery.state === "pending") return t(delivery.last_attempt_at ? "webhooks.state.retrying" : "webhooks.state.waiting");
  return t(`webhooks.state.${delivery.state}`);
}

function reason(delivery: WebhookDelivery): string {
  return delivery.failure ? t(`webhooks.failure.${delivery.failure}`, { status: delivery.status_code ?? "" }) : "";
}

const time = (value: string): string => new Date(value).toLocaleString();
</script>

<template>
  <section
    class="delivery-log"
    :aria-label="t('webhooks.log_of', { url: props.webhook.url })"
  >
    <ScreenState
      :loading="loading"
      :error="error"
      :retry="load"
      :loading-label="t('webhooks.log_loading')"
    >
      <p v-if="deliveries.length === 0">
        {{ t("webhooks.log_empty") }}
      </p>
      <ul
        v-else
        class="delivery-list"
      >
        <li
          v-for="delivery in deliveries"
          :key="delivery.id"
          class="delivery-row"
        >
          <div class="delivery-line">
            <span class="mono">{{ delivery.event_type }}</span>
            <UiBadge :variant="delivery.state === 'succeeded' ? 'success' : delivery.state === 'failed' ? 'danger' : 'info'">
              {{ state(delivery) }}
            </UiBadge>
          </div>
          <p class="muted">
            {{ t("webhooks.log_meta", { created: time(delivery.created_at), attempts: delivery.attempts }) }}
            <template v-if="delivery.latency_ms !== undefined">
              · {{ t("webhooks.latency", { ms: delivery.latency_ms }) }}
            </template>
          </p>
          <p v-if="reason(delivery)">
            {{ reason(delivery) }}
          </p>
          <p
            v-if="delivery.state === 'pending' && delivery.last_attempt_at && delivery.next_attempt_at"
            class="muted"
          >
            {{ t("webhooks.next_attempt", { time: time(delivery.next_attempt_at) }) }}
          </p>
          <pre
            v-if="delivery.response_body"
            class="delivery-response mono"
          >{{ delivery.response_body }}</pre>
        </li>
      </ul>
      <UiButton
        type="button"
        size="sm"
        variant="ghost"
        @click="load"
      >
        {{ t("webhooks.log_refresh") }}
      </UiButton>
    </ScreenState>
  </section>
</template>

<style scoped>
.delivery-log,
.delivery-list,
.delivery-row {
  display: grid;
  gap: var(--space-3);
}
.delivery-log {
  margin-top: var(--space-4);
  border-top: 1px solid var(--color-border);
  padding-top: var(--space-4);
}
.delivery-list {
  list-style: none;
  margin: 0;
  padding: 0;
}
.delivery-row {
  gap: var(--space-1);
}
.delivery-line {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
}
.delivery-response {
  max-height: 10rem;
  overflow: auto;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  margin: 0;
}
</style>
