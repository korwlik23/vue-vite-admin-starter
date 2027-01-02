<script setup lang="ts">
import { Check } from "@lucide/vue";

import { useI18n } from "@/i18n/i18n";

/** Progress through a task with a fixed order. `current` counts from 0; equal to the number of steps, all are done. */
defineProps<{ steps: readonly { title: string; description?: string }[]; current: number; label: string }>();
const { t } = useI18n();
</script>

<template>
  <ol
    class="ui-stepper"
    :aria-label="label"
  >
    <li
      v-for="(step, index) in steps"
      :key="index"
      :class="{ 'is-done': index < current, 'is-current': index === current }"
      :aria-current="index === current ? 'step' : undefined"
    >
      <span class="ui-stepper__mark">
        <Check
          v-if="index < current"
          :size="16"
          :stroke-width="2.5"
          aria-hidden="true"
        />
        <template v-else>{{ index + 1 }}</template>
        <span
          v-if="index < current"
          class="sr-only"
        >{{ t("ui.step_done") }}</span>
      </span>
      <span class="ui-stepper__text"><strong>{{ step.title }}</strong><span v-if="step.description">{{ step.description }}</span></span>
    </li>
  </ol>
</template>

<style scoped>
.ui-stepper { display: flex; gap: var(--space-4); margin: 0; padding: 0; list-style: none; }
.ui-stepper li { position: relative; display: grid; flex: 1; align-content: start; gap: var(--space-2); }
.ui-stepper li:not(:last-child)::after { position: absolute; top: 1rem; inset-inline: 2.5rem calc(var(--space-4) * -1 + 0.5rem); height: 2px; background: var(--color-border); content: ""; }
.ui-stepper li.is-done::after { background: var(--color-action); }
.ui-stepper__mark { position: relative; display: grid; width: 2rem; height: 2rem; place-items: center; border: 2px solid var(--color-border-strong); border-radius: var(--radius-pill); color: var(--color-text-muted); background: var(--color-surface); font-size: var(--text-sm); font-weight: 600; }
.is-done .ui-stepper__mark { border-color: var(--color-action); color: var(--color-text-inverse); background: var(--color-action); }
.is-current .ui-stepper__mark { border-color: var(--color-action); color: var(--color-action); }
.ui-stepper__text { display: grid; gap: 2px; color: var(--color-text-muted); font-size: var(--text-sm); }
.ui-stepper__text strong { color: var(--color-text); font-size: 0.9375rem; font-weight: 600; }
@media (max-width: 40rem) {
  .ui-stepper { display: grid; }
  .ui-stepper li { grid-template-columns: auto minmax(0, 1fr); gap: var(--space-3); }
  .ui-stepper li:not(:last-child)::after { inset-block: 2.25rem -0.75rem; inset-inline: calc(1rem - 1px) auto; width: 2px; height: auto; }
}
</style>
