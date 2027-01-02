<script setup lang="ts">
import { RouterLink } from "vue-router";

/** Navigation that looks like a button. It stays a link, so middle-click and "open in new tab" work. */
withDefaults(defineProps<{
  to: string;
  variant?: "primary" | "secondary" | "ghost";
  size?: "sm" | "md";
}>(), { variant: "primary", size: "md" });
</script>

<template>
  <RouterLink
    :to="to"
    :class="['ui-button-link', `ui-button-link--${variant}`, `ui-button-link--${size}`]"
  >
    <slot />
  </RouterLink>
</template>

<style scoped>
.ui-button-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  min-height: 2.75rem;
  padding-inline: var(--space-4);
  border: 1px solid transparent;
  border-radius: var(--radius-md);
  font-size: 0.9375rem;
  font-weight: 600;
  text-decoration: none;
  white-space: nowrap;
}

.ui-button-link--sm {
  min-height: var(--control-height-md);
  padding-inline: var(--space-3);
  font-size: var(--text-sm);
}

.ui-button-link--primary {
  color: var(--color-text-inverse);
  background: var(--color-action);
  box-shadow: var(--shadow-control);
}

.ui-button-link--primary:hover {
  background: var(--color-action-hover);
}

.ui-button-link--secondary {
  border-color: var(--color-border-strong);
  color: var(--color-text);
  background: var(--color-surface);
  box-shadow: var(--shadow-control);
}

.ui-button-link--secondary:hover {
  background: var(--color-surface-strong);
}

.ui-button-link--ghost {
  color: var(--color-action);
  background: transparent;
}

.ui-button-link--ghost:hover {
  background: var(--color-action-soft);
}
</style>
