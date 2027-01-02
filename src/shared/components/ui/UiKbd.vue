<script setup lang="ts">
/** Keys to press together, such as Ctrl and K. */
defineProps<{ keys: readonly string[] }>();
</script>

<template>
  <span class="ui-kbd"><kbd
    v-for="key in keys"
    :key="key"
  >{{ key }}</kbd></span>
</template>

<style scoped>
.ui-kbd { display: inline-flex; gap: var(--space-1); }
.ui-kbd kbd { min-width: 1.5rem; padding: 0 var(--space-2); border: 1px solid var(--color-border-strong); border-bottom-width: 2px; border-radius: var(--radius-xs); color: var(--color-text-muted); background: var(--color-surface); font-family: inherit; font-size: 0.75rem; line-height: 1.375rem; text-align: center; }
</style>
