<script setup lang="ts">
import { useI18n } from "@/i18n/i18n";
import UiButton from "@/shared/components/ui/UiButton.vue";

defineProps<{
  retry: () => void;
  message?: string;
}>();

const { t } = useI18n();
</script>

<template>
  <section
    class="feedback-state"
    aria-labelledby="error-title"
  >
    <h1 id="error-title">
      {{ t("common.status.error_title") }}
    </h1>
    <p>{{ message || t("common.status.error_body") }}</p>
    <UiButton
      type="button"
      @click="retry"
    >
      {{ t("common.actions.retry") }}
    </UiButton>
  </section>
</template>

<style scoped>
.feedback-state {
  display: grid;
  max-width: var(--content-reading);
  gap: var(--space-4);
  padding-block: var(--space-12);
}
.feedback-state h1, .feedback-state p { margin: 0; }
.feedback-state p { color: var(--color-text-muted); }
</style>
