<script setup lang="ts">
import { useI18n } from "@/i18n/i18n";
import { UiAlert, UiButton, UiCopyButton } from "@/shared/components/ui";

/** Shows a new signing secret once; it cannot be fetched again after dismissal. */
const props = defineProps<{ secret: string }>();
const emit = defineEmits<{ dismiss: [] }>();
const { t } = useI18n();
</script>

<template>
  <UiAlert
    variant="warning"
    :title="t('webhooks.secret.title')"
  >
    <p>{{ t("webhooks.secret.once") }}</p>
    <div class="secret-row">
      <code
        class="secret mono"
        data-testid="webhook-secret"
      >{{ props.secret }}</code>
      <UiCopyButton :value="props.secret" />
    </div>
    <div class="secret-actions">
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
.secret-row {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  margin-block: var(--space-2);
}
.secret {
  min-width: 0;
  overflow-wrap: anywhere;
}
.secret-actions {
  display: flex;
  gap: var(--space-2);
}
</style>
