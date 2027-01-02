<script setup lang="ts">
import { useI18n } from "@/i18n/i18n";
import { UiAlert, UiButton, UiCopyButton } from "@/shared/components/ui";

/** Shows a new key's token once; it cannot be fetched again after dismissal. */
const props = defineProps<{ token: string }>();
const emit = defineEmits<{ dismiss: [] }>();
const { t } = useI18n();
</script>

<template>
  <UiAlert
    variant="warning"
    :title="t('api_keys.token.title')"
  >
    <p>{{ t("api_keys.token.once") }}</p>
    <div class="token-row">
      <code
        class="token mono"
        data-testid="api-key-token"
      >{{ props.token }}</code>
      <UiCopyButton :value="props.token" />
    </div>
    <div class="token-actions">
      <UiButton
        type="button"
        size="sm"
        variant="ghost"
        @click="emit('dismiss')"
      >
        {{ t("api_keys.token.dismiss") }}
      </UiButton>
    </div>
  </UiAlert>
</template>

<style scoped>
.token-row {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  margin-block: var(--space-2);
}
.token {
  min-width: 0;
  overflow-wrap: anywhere;
}
.token-actions {
  display: flex;
  gap: var(--space-2);
}
</style>
