<script setup lang="ts">
withDefaults(
  defineProps<{
    id: string;
    label: string;
    hint?: string | undefined;
    error?: string | undefined;
    required?: boolean;
  }>(),
  { hint: "", error: "", required: false },
);
</script>

<template>
  <div class="ui-field">
    <label :for="id">
      {{ label }}<span
        v-if="required"
        aria-hidden="true"
      > *</span>
    </label>
    <div class="ui-field__control">
      <slot />
    </div>
    <p
      v-if="error"
      :id="`${id}-error`"
      class="ui-field__error"
      role="alert"
    >
      {{ error }}
    </p>
    <p
      v-else-if="hint"
      :id="`${id}-hint`"
      class="ui-field__hint"
    >
      {{ hint }}
    </p>
  </div>
</template>

<style scoped>
/* A taller neighbour in the same row must not stretch the gap between label and control. */
.ui-field { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: var(--space-2); }
.ui-field label { color: var(--color-text); font-size: var(--text-sm); font-weight: 600; }
.ui-field__hint, .ui-field__error { margin: 0; font-size: 0.8125rem; line-height: var(--line-normal); }
.ui-field__hint { color: var(--color-text-muted); }
.ui-field__error { color: var(--color-danger); }
</style>
