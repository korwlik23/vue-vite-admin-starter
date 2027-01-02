<script setup lang="ts" generic="T extends string">
import type { Component } from "vue";

/** A choice that needs explaining: each option is a card with a description. Native radio buttons underneath. */
defineProps<{ modelValue: T; options: readonly { value: T; label: string; description?: string; icon?: Component; disabled?: boolean }[]; label: string; name: string }>();
const emit = defineEmits<{ "update:modelValue": [value: T] }>();
</script>

<template>
  <div
    class="ui-radio-cards"
    role="radiogroup"
    :aria-label="label"
  >
    <label
      v-for="option in options"
      :key="option.value"
      class="ui-radio-card"
    >
      <input
        type="radio"
        class="sr-only"
        :name="name"
        :value="option.value"
        :checked="option.value === modelValue"
        :disabled="option.disabled"
        @change="emit('update:modelValue', option.value)"
      >
      <component
        :is="option.icon"
        v-if="option.icon"
        class="ui-radio-card__icon"
        :size="20"
        :stroke-width="1.75"
        aria-hidden="true"
      />
      <span class="ui-radio-card__text"><strong>{{ option.label }}</strong><span v-if="option.description">{{ option.description }}</span></span>
      <span
        class="ui-radio-card__dot"
        aria-hidden="true"
      />
    </label>
  </div>
</template>

<style scoped>
.ui-radio-cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr)); gap: var(--space-3); }
.ui-radio-card { position: relative; display: flex; gap: var(--space-3); padding: var(--space-4); border: 1px solid var(--color-border-strong); border-radius: var(--radius-lg); background: var(--color-surface); cursor: pointer; }
.ui-radio-card:hover { border-color: var(--color-text-subtle); }
.ui-radio-card:has(input:checked) { border-color: var(--color-action); background: var(--color-action-soft); }
.ui-radio-card:has(input:focus-visible) { outline: 3px solid var(--color-focus); outline-offset: 2px; }
.ui-radio-card:has(input:disabled) { cursor: not-allowed; opacity: 0.5; }
.ui-radio-card__icon { flex: none; margin-top: 1px; color: var(--color-action); }
.ui-radio-card__text { display: grid; flex: 1; align-content: start; gap: 2px; color: var(--color-text-muted); font-size: var(--text-sm); }
.ui-radio-card__text strong { color: var(--color-text); font-size: 0.9375rem; font-weight: 600; }
.ui-radio-card__dot { width: 1.125rem; height: 1.125rem; flex: none; margin-top: 2px; border: 1.5px solid var(--color-border-strong); border-radius: var(--radius-circle); background: var(--color-surface); }
.ui-radio-card input:checked ~ .ui-radio-card__dot { border: 0.3125rem solid var(--color-action); }
</style>
