<script setup lang="ts">
/** A square button with only an icon. `label` is required: it is the button's name for screen readers and its hover text. */
withDefaults(defineProps<{ label: string; variant?: "ghost" | "secondary" | "danger"; disabled?: boolean }>(), { variant: "ghost", disabled: false });
</script>

<template>
  <button
    type="button"
    :class="['ui-icon-button', `ui-icon-button--${variant}`]"
    :aria-label="label"
    :title="label"
    :disabled="disabled"
  >
    <slot />
  </button>
</template>

<style scoped>
.ui-icon-button { display: inline-grid; width: var(--control-height-md); height: var(--control-height-md); flex: none; place-items: center; padding: 0; border: 1px solid transparent; border-radius: var(--radius-md); color: var(--color-text-muted); background: transparent; cursor: pointer; }
.ui-icon-button:hover:not(:disabled) { color: var(--color-text); background: var(--color-surface-strong); }
.ui-icon-button:focus-visible { outline-offset: 2px; }
.ui-icon-button:disabled { cursor: not-allowed; opacity: 0.45; }
.ui-icon-button--secondary { border-color: var(--color-border-strong); background: var(--color-surface); box-shadow: var(--shadow-control); }
.ui-icon-button--danger { color: var(--color-danger); }
.ui-icon-button--danger:hover:not(:disabled) { color: var(--color-danger); background: var(--color-danger-soft); }
</style>
