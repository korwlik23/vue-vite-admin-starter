<script setup lang="ts">
import { onMounted, ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import { getEffectivePermissions } from "@/modules/authorization/api/permissions.client";
import {
  createWebhook,
  deleteWebhook,
  listWebhooks,
  rotateWebhookSecret,
  testWebhook,
  updateWebhook,
  type Webhook,
  type WebhookValues,
} from "@/modules/webhooks/api/webhooks.client";
import WebhookDeliveryLog from "@/modules/webhooks/components/WebhookDeliveryLog.vue";
import WebhookForm from "@/modules/webhooks/components/WebhookForm.vue";
import WebhookSecretNotice from "@/modules/webhooks/components/WebhookSecretNotice.vue";
import WebhookSummary from "@/modules/webhooks/components/WebhookSummary.vue";
import type { APIClient } from "@/shared/api/client";
import { safeError } from "@/shared/api/errors";
import MutationNotices from "@/shared/components/feedback/MutationNotices.vue";
import ScreenState from "@/shared/components/feedback/ScreenState.vue";
import { UiCard, UiEmptyState, UiPage, UiPageHeader } from "@/shared/components/ui";
import { askConfirm } from "@/shared/composables/useConfirm";
import { useMutationState } from "@/shared/composables/useMutationState";
import { hasPermission } from "@/shared/permissions/permissions";

/** Webhooks of the whole system; people without the manage permission see them read-only. */
const props = defineProps<{ client: APIClient }>();

const { t } = useI18n();
const webhooks = ref<Webhook[]>([]);
const eventTypes = ref<string[]>([]);
const canManage = ref(false);
const editing = ref("");
const openLog = ref("");
const secret = ref("");
/** Changing a version rebuilds the component: an empty form, a fresh log. */
const formVersion = ref(0);
const logVersion = ref(0);
const loading = ref(true);
const error = ref("");
const mutation = useMutationState();

onMounted(() => void load());

async function load(): Promise<void> {
  loading.value = true;
  error.value = "";
  try {
    const [list, effective] = await Promise.all([listWebhooks(props.client), getEffectivePermissions(props.client)]);
    webhooks.value = list.items;
    eventTypes.value = list.event_types;
    canManage.value = hasPermission(effective.permissions, "webhooks.endpoints.manage.system");
  } catch (cause) {
    error.value = safeError(cause).message;
  } finally {
    loading.value = false;
  }
}

function replace(updated: Webhook): void {
  webhooks.value = webhooks.value.map((item) => (item.id === updated.id ? updated : item));
}

async function create(values: WebhookValues): Promise<void> {
  const created = await mutation.run("new", () => createWebhook(props.client, values), t("webhooks.created"));
  if (!created) return;
  webhooks.value = [...webhooks.value, created.webhook];
  secret.value = created.secret;
  formVersion.value += 1;
}

async function update(webhook: Webhook, values: WebhookValues): Promise<void> {
  const request = { ...values, expected_version: webhook.version };
  const updated = await mutation.run(webhook.id, () => updateWebhook(props.client, webhook.id, request), t("webhooks.updated"));
  if (!updated) return;
  replace(updated);
  editing.value = "";
}

async function rotate(webhook: Webhook): Promise<void> {
  if (!(await askConfirm({
    title: t("webhooks.rotate_confirm", { url: webhook.url }),
    description: t("webhooks.rotate_confirm_text", { url: webhook.url }),
    confirmLabel: t("webhooks.rotate"),
    destructive: true,
  }))) return;
  const rotated = await mutation.run(webhook.id, () => rotateWebhookSecret(props.client, webhook.id), t("webhooks.rotated"));
  if (!rotated) return;
  replace(rotated.webhook);
  secret.value = rotated.secret;
}

async function test(webhook: Webhook): Promise<void> {
  const queued = await mutation.run(webhook.id, () => testWebhook(props.client, webhook.id), t("webhooks.test_queued"));
  if (!queued) return;
  openLog.value = webhook.id;
  logVersion.value += 1;
}

async function remove(webhook: Webhook): Promise<void> {
  if (!(await askConfirm({
    title: t("webhooks.delete_confirm", { url: webhook.url }),
    description: t("webhooks.delete_confirm_text", { url: webhook.url }),
    confirmLabel: t("webhooks.delete"),
    destructive: true,
  }))) return;
  const removed = await mutation.run(webhook.id, () => deleteWebhook(props.client, webhook.id), t("webhooks.deleted"));
  if (!removed) return;
  webhooks.value = webhooks.value.filter((item) => item.id !== webhook.id);
  secret.value = "";
}
</script>

<template>
  <UiPage>
    <UiPageHeader
      :title="t('webhooks.title')"
      :description="t('webhooks.summary')"
    />
    <MutationNotices
      :notice="mutation.notice.value"
      :error="mutation.error.value"
    />
    <WebhookSecretNotice
      v-if="secret"
      :key="secret"
      :secret="secret"
      @dismiss="secret = ''"
    />
    <ScreenState
      :loading="loading"
      :error="error"
      :retry="load"
      :loading-label="t('webhooks.loading')"
    >
      <UiCard
        v-if="canManage"
        :title="t('webhooks.create.title')"
      >
        <WebhookForm
          :key="formVersion"
          :event-types="eventTypes"
          :busy="mutation.busy.value === 'new'"
          @submit="create"
        />
      </UiCard>
      <UiEmptyState
        v-if="webhooks.length === 0"
        :title="t('webhooks.empty_title')"
        :description="t('webhooks.empty_body')"
      />
      <UiCard
        v-for="webhook in webhooks"
        v-else
        :key="webhook.id"
        :title="webhook.url"
      >
        <WebhookForm
          v-if="editing === webhook.id"
          :webhook="webhook"
          :event-types="eventTypes"
          :busy="mutation.busy.value === webhook.id"
          @submit="update(webhook, $event)"
          @cancel="editing = ''"
        />
        <WebhookSummary
          v-else
          :webhook="webhook"
          :can-manage="canManage"
          :busy="mutation.busy.value === webhook.id"
          :log-open="openLog === webhook.id"
          @edit="editing = webhook.id"
          @test="test(webhook)"
          @rotate="rotate(webhook)"
          @remove="remove(webhook)"
          @toggle-log="openLog = openLog === webhook.id ? '' : webhook.id"
        />
        <WebhookDeliveryLog
          v-if="openLog === webhook.id"
          :key="logVersion"
          :client="props.client"
          :webhook="webhook"
        />
      </UiCard>
    </ScreenState>
  </UiPage>
</template>
