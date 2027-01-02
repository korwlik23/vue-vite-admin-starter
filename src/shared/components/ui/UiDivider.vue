<script setup lang="ts">
/** A line between parts of a form or card, with an optional word in the middle. */
withDefaults(defineProps<{ label?: string }>(), { label: "" });
</script>

<template>
  <div
    class="ui-divider"
    role="separator"
    :aria-label="label || undefined"
  >
    <span v-if="label">{{ label }}</span>
  </div>
</template>

<style scoped>
.ui-divider { display: flex; align-items: center; gap: var(--space-3); color: var(--color-text-subtle); font-size: var(--text-sm); }
.ui-divider::before, .ui-divider::after { height: 1px; flex: 1; background: var(--color-border); content: ""; }
.ui-divider:not(:has(span)) { gap: 0; }
</style>
