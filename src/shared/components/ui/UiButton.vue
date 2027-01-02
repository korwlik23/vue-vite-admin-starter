<script setup lang="ts">
import { computed } from "vue";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "danger-quiet";
type ButtonSize = "sm" | "md" | "lg";

const props = withDefaults(
  defineProps<{
    variant?: ButtonVariant;
    size?: ButtonSize;
    type?: "button" | "submit" | "reset";
    disabled?: boolean;
    loading?: boolean;
    loadingLabel?: string;
  }>(),
  {
    variant: "primary",
    size: "md",
    type: "button",
    disabled: false,
    loading: false,
    loadingLabel: "Loading…",
  },
);

const isDisabled = computed(() => props.disabled || props.loading);
</script>

<template>
  <button
    :type="props.type"
    :disabled="isDisabled"
    :aria-busy="props.loading ? 'true' : undefined"
    :class="[
      'ui-button',
      `ui-button--${props.variant}`,
      `ui-button--${props.size}`,
    ]"
  >
    <span
      v-if="props.loading"
      class="ui-button__spinner"
      aria-hidden="true"
    />
    <span class="ui-button__label"><template v-if="props.loading">{{ props.loadingLabel }}</template><slot v-else /></span>
  </button>
</template>

<style scoped>
.ui-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  min-height: 2.75rem;
  border: 1px solid transparent;
  border-radius: var(--radius-md);
  padding-inline: var(--space-4);
  font: inherit;
  font-size: 0.9375rem;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
  transition:
    background var(--motion-fast) var(--ease-standard),
    border-color var(--motion-fast) var(--ease-standard);
}

.ui-button:focus-visible { outline-color: var(--color-focus); outline-offset: 2px; }
.ui-button--sm { min-height: var(--control-height-md); padding-inline: var(--space-3); font-size: var(--text-sm); }
.ui-button--lg { min-height: var(--control-height-lg); padding-inline: var(--space-5); }
.ui-button--primary { color: var(--color-text-inverse); background: var(--color-action); box-shadow: var(--shadow-control); }
.ui-button--primary:hover:not(:disabled) { background: var(--color-action-hover); }
.ui-button--secondary { color: var(--color-text); border-color: var(--color-border-strong); background: var(--color-surface); box-shadow: var(--shadow-control); }
.ui-button--secondary:hover:not(:disabled) { background: var(--color-surface-strong); }
.ui-button--ghost { color: var(--color-action); background: transparent; }
.ui-button--ghost:hover:not(:disabled) { background: var(--color-action-soft); }
.ui-button--danger { color: var(--color-text-inverse); background: var(--color-danger); }
.ui-button--danger:hover:not(:disabled) { background: var(--color-danger-hover); }
.ui-button--danger-quiet { color: var(--color-danger); border-color: var(--color-border-strong); background: var(--color-surface); }
.ui-button--danger-quiet:hover:not(:disabled) { border-color: var(--color-danger); background: var(--color-danger-soft); }
.ui-button:disabled { cursor: not-allowed; }
.ui-button[aria-busy="true"] { opacity: 0.75; }
/* A control that cannot be used yet is grey, not a faded version of the accent. */
.ui-button:disabled:not([aria-busy="true"]) { border-color: var(--color-border); color: var(--color-text-subtle); background: var(--color-surface-strong); box-shadow: none; }
.ui-button--ghost:disabled:not([aria-busy="true"]) { border-color: transparent; background: transparent; }
/* Icons put in the slot sit beside the text. */
.ui-button__label { display: inline-flex; align-items: center; gap: var(--space-2); }
.ui-button__spinner {
  width: 0.9rem;
  height: 0.9rem;
  border: 2px solid currentColor;
  border-right-color: transparent;
  border-radius: var(--radius-pill);
  animation: ui-spin 700ms linear infinite;
}

@keyframes ui-spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .ui-button__spinner { animation: none; } }
</style>
