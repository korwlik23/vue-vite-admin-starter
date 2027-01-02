<script setup lang="ts">
import { CircleAlert } from "@lucide/vue";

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
    <span
      class="feedback-state__icon"
      aria-hidden="true"
    ><CircleAlert :size="22" /></span>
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
.feedback-state { display: grid; justify-items: center; gap: var(--space-3); padding: var(--space-10) var(--space-5); text-align: center; }
.feedback-state__icon { display: grid; width: var(--space-12); height: var(--space-12); place-items: center; border-radius: var(--radius-pill); color: var(--color-danger); background: var(--color-danger-soft); }
.feedback-state__title, .feedback-state p { margin: 0; }
.feedback-state__title { font-size: var(--text-lg); }
.feedback-state p { max-width: var(--content-reading); color: var(--color-text-muted); }
</style>
