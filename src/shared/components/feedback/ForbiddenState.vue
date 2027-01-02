<script setup lang="ts">
import { Lock } from "@lucide/vue";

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
    <span
      class="feedback-state__icon"
      aria-hidden="true"
    ><Lock :size="22" /></span>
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
.feedback-state { display: grid; justify-items: center; gap: var(--space-3); padding: var(--space-10) var(--space-5); text-align: center; }
.feedback-state__icon { display: grid; width: var(--space-12); height: var(--space-12); place-items: center; border-radius: var(--radius-pill); color: var(--color-action); background: var(--color-action-soft); }
.feedback-state__title, .feedback-state p { margin: 0; }
.feedback-state__title { font-size: var(--text-lg); }
.feedback-state p { max-width: var(--content-reading); color: var(--color-text-muted); }
.feedback-state a { display: inline-flex; min-height: 2.75rem; align-items: center; font-weight: 600; }
</style>
