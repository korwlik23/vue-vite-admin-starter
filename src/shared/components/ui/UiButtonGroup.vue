<script setup lang="ts">
/** Joins related secondary buttons into one strip. */
defineProps<{ label: string }>();
</script>

<template>
  <div
    class="ui-button-group"
    role="group"
    :aria-label="label"
  >
    <slot />
  </div>
</template>

<style scoped>
.ui-button-group { display: inline-flex; max-width: 100%; }
.ui-button-group > :deep(*) { border-radius: var(--radius-none); }
.ui-button-group > :deep(:first-child) { border-start-start-radius: var(--radius-md); border-end-start-radius: var(--radius-md); }
.ui-button-group > :deep(:last-child) { border-start-end-radius: var(--radius-md); border-end-end-radius: var(--radius-md); }
.ui-button-group > :deep(* + *) { margin-inline-start: -1px; }
.ui-button-group > :deep(:focus-visible) { z-index: 1; }
</style>
