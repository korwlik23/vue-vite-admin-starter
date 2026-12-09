<script setup lang="ts">
import { ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import { UiAlert, UiButton } from "@/shared/components/ui";

/** Shows a new key's token once; it cannot be fetched again after dismissal. */
const props = defineProps<{ token: string }>();
const emit = defineEmits<{ dismiss: [] }>();
const { t } = useI18n();
const copied = ref(false);

async function copy(): Promise<void> {
  await globalThis.navigator?.clipboard?.writeText(props.token);
  copied.value = true;
}
</script>

<template>
  <UiAlert
    variant="warning"
    :title="t('api_keys.token.title')"
  >
    <p>{{ t("api_keys.token.once") }}</p>
    <code
      class="token mono"
      data-testid="api-key-token"
    >{{ props.token }}</code>
    <div class="token-actions">
      <UiButton
        type="button"
        size="sm"
        @click="copy"
      >
        {{ copied ? t("api_keys.token.copied") : t("api_keys.token.copy") }}
      </UiButton>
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
.token {
  display: block;
  overflow-wrap: anywhere;
  padding: var(--space-2);
  margin-block: var(--space-2);
}
.token-actions {
  display: flex;
  gap: var(--space-2);
}
</style>
