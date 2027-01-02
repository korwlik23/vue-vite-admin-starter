<script setup lang="ts">
import { computed, ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import type { Webhook, WebhookValues } from "@/modules/webhooks/api/webhooks.client";
import { UiButton, UiCheckbox, UiField, UiInput } from "@/shared/components/ui";

/** Adds a webhook, or edits one when `webhook` is given. */
const props = defineProps<{ webhook?: Webhook; eventTypes: readonly string[]; busy: boolean }>();
const emit = defineEmits<{ submit: [values: WebhookValues]; cancel: [] }>();

const { t } = useI18n();
const id = `webhook-${props.webhook?.id ?? "new"}`;
const url = ref(props.webhook?.url ?? "");
const description = ref(props.webhook?.description ?? "");
const selected = ref<string[]>([...(props.webhook?.event_types ?? [])]);
const enabled = ref(props.webhook?.enabled ?? true);
const ready = computed(() => isWebURL(url.value.trim()) && selected.value.length > 0);

/** The API decides which addresses are allowed; this only catches typing mistakes. */
function isWebURL(value: string): boolean {
  return /^https?:\/\//.test(value) && globalThis.URL.canParse(value);
}

function toggle(eventType: string, on: boolean): void {
  selected.value = on ? [...selected.value, eventType] : selected.value.filter((item) => item !== eventType);
}

function submit(): void {
  if (!ready.value) return;
  emit("submit", {
    url: url.value.trim(),
    description: description.value.trim(),
    event_types: [...selected.value],
    enabled: enabled.value,
  });
}
</script>

<template>
  <form
    class="webhook-form"
    :aria-label="props.webhook ? t('webhooks.edit_of', { url: props.webhook.url }) : t('webhooks.create.title')"
    @submit.prevent="submit"
  >
    <UiField
      :id="`${id}-url`"
      :label="t('webhooks.url')"
      :hint="t('webhooks.url_hint')"
      required
    >
      <UiInput
        :id="`${id}-url`"
        v-model="url"
        type="url"
        maxlength="2048"
        autocomplete="off"
      />
    </UiField>
    <UiField
      :id="`${id}-description`"
      :label="t('webhooks.description')"
    >
      <UiInput
        :id="`${id}-description`"
        v-model="description"
        maxlength="200"
        autocomplete="off"
      />
    </UiField>
    <fieldset class="webhook-events">
      <legend>{{ t("webhooks.events") }}</legend>
      <UiCheckbox
        v-for="eventType in props.eventTypes"
        :key="eventType"
        :name="eventType"
        :model-value="selected.includes(eventType)"
        @update:model-value="toggle(eventType, $event)"
      >
        <span class="mono">{{ eventType }}</span>
      </UiCheckbox>
    </fieldset>
    <UiCheckbox
      :id="`${id}-enabled`"
      v-model="enabled"
    >
      {{ t("webhooks.enabled") }}
    </UiCheckbox>
    <div class="webhook-form-actions">
      <UiButton
        type="submit"
        :disabled="!ready"
        :loading="props.busy"
      >
        {{ props.webhook ? t("webhooks.save") : t("webhooks.create.submit") }}
      </UiButton>
      <UiButton
        v-if="props.webhook"
        type="button"
        variant="ghost"
        @click="emit('cancel')"
      >
        {{ t("webhooks.cancel") }}
      </UiButton>
    </div>
  </form>
</template>

<style scoped>
.webhook-form,
.webhook-form {
  display: grid;
  gap: var(--space-4);
  justify-items: start;
  max-width: var(--content-reading);
}
.webhook-form > :deep(.ui-field),
.webhook-events {
  width: 100%;
}
.webhook-events {
  display: grid;
  gap: var(--space-4);
}
.webhook-events {
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 15rem), 1fr));
  gap: 0 var(--space-4);
  border: 0;
  padding: 0;
  margin: 0;
}
.webhook-events legend {
  font-size: var(--text-sm);
  font-weight: 600;
}
.webhook-form-actions {
  display: flex;
  gap: var(--space-2);
}
</style>
