<script setup lang="ts">
import { useI18n } from "@/i18n/i18n";

/** Full page at /403 (h1), or a section inside a module screen that already has its own h1. */
withDefaults(defineProps<{ headingLevel?: "h1" | "h2" }>(), { headingLevel: "h1" });

const { t } = useI18n();
</script>

<template>
  <section
    class="feedback-state"
    aria-labelledby="forbidden-title"
  >
    <component
      :is="headingLevel"
      id="forbidden-title"
      class="feedback-state__title"
    >
      {{ t("common.forbidden.title") }}
    </component>
    <p>{{ t("common.forbidden.body") }}</p>
    <a href="/">{{ t("common.forbidden.home") }}</a>
  </section>
</template>

<style scoped>
.feedback-state {
  display: grid;
  max-width: var(--content-reading);
  gap: var(--space-3);
  padding: var(--space-8) var(--space-6);
  border: 1px dashed var(--color-border-strong);
  border-radius: var(--radius-lg);
}

.feedback-state__title,
.feedback-state p {
  margin: 0;
}

.feedback-state__title {
  font-size: var(--text-lg);
}

.feedback-state p {
  color: var(--color-text-muted);
}

.feedback-state a {
  font-weight: 600;
}
</style>
