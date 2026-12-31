<script setup lang="ts">
import { ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import { UiAlert, UiButton } from "@/shared/components/ui";

/** Shows a new signing secret once; it cannot be fetched again after dismissal. */
const props = defineProps<{ secret: string }>();
const emit = defineEmits<{ dismiss: [] }>();
const { t } = useI18n();
const copied = ref(false);

async function copy(): Promise<void> {
  await globalThis.navigator?.clipboard?.writeText(props.secret);
  copied.value = true;
}
</script>

<template>
  <UiAlert
    variant="warning"
    :title="t('webhooks.secret.title')"
  >
    <p>{{ t("webhooks.secret.once") }}</p>
    <code
      class="secret mono"
      data-testid="webhook-secret"
    >{{ props.secret }}</code>
    <div class="secret-actions">
      <UiButton
        type="button"
        size="sm"
        @click="copy"
      >
        {{ copied ? t("webhooks.secret.copied") : t("webhooks.secret.copy") }}
      </UiButton>
      <UiButton
        type="button"
        size="sm"
        variant="ghost"
        data-testid="webhook-secret-dismiss"
        @click="emit('dismiss')"
      >
        {{ t("webhooks.secret.dismiss") }}
      </UiButton>
    </div>
  </UiAlert>
</template>

<style scoped>
.secret {
  display: block;
  overflow-wrap: anywhere;
  padding: var(--space-2);
  margin-block: var(--space-2);
}
.secret-actions {
  display: flex;
  gap: var(--space-2);
}
</style>
