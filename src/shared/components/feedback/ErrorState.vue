<script setup lang="ts">
import { useI18n } from "@/i18n/i18n";
import UiButton from "@/shared/components/ui/UiButton.vue";

/** Full screen (h1), or a section inside a screen that already has its own h1. */
withDefaults(defineProps<{
  retry: () => void;
  message?: string;
  headingLevel?: "h1" | "h2";
}>(), { message: "", headingLevel: "h1" });

const { t } = useI18n();
</script>

<template>
  <section
    class="feedback-state"
    aria-labelledby="error-title"
  >
    <component
      :is="headingLevel"
      id="error-title"
      class="feedback-state__title"
    >
      {{ t("common.status.error_title") }}
    </component>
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
.feedback-state__title, .feedback-state p { margin: 0; }
.feedback-state p { color: var(--color-text-muted); }
</style>
