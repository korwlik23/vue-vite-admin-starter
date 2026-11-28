<script setup lang="ts">
import { useI18n } from "@/i18n/i18n";
import ForbiddenState from "@/shared/components/feedback/ForbiddenState.vue";
import LoadingState from "@/shared/components/feedback/LoadingState.vue";
import UiAlert from "@/shared/components/ui/UiAlert.vue";
import UiButton from "@/shared/components/ui/UiButton.vue";

/**
 * The states every module screen shares, in priority order: no access, loading, failed to load.
 * The default slot renders only once the screen has its data.
 */
withDefaults(defineProps<{
  forbidden?: boolean;
  loading?: boolean;
  error?: string;
  retry?: (() => void) | undefined;
  loadingLabel?: string;
}>(), { forbidden: false, loading: false, error: "", retry: undefined, loadingLabel: "" });

const { t } = useI18n();
</script>

<template>
  <ForbiddenState
    v-if="forbidden"
    heading-level="h2"
  />
  <LoadingState
    v-else-if="loading"
    :label="loadingLabel"
  />
  <UiAlert
    v-else-if="error"
    variant="danger"
    :title="t('common.status.error_title')"
  >
    <p class="screen-state__message">
      {{ error }}
    </p>
    <UiButton
      v-if="retry"
      variant="secondary"
      size="sm"
      type="button"
      @click="retry()"
    >
      {{ t("common.actions.retry") }}
    </UiButton>
  </UiAlert>
  <slot v-else />
</template>

<style scoped>
.screen-state__message {
  margin: 0 0 var(--space-3);
}
</style>
