<script setup lang="ts">
/** Grey shapes in place of content that is loading. Decoration only: put aria-busy on the region around it. */
withDefaults(defineProps<{ lines?: number; shape?: "text" | "block" | "circle" }>(), { lines: 1, shape: "text" });
</script>

<template>
  <span
    class="ui-skeleton"
    aria-hidden="true"
  ><span
    v-for="line in lines"
    :key="line"
    :class="`ui-skeleton__${shape}`"
  /></span>
</template>

<style scoped>
.ui-skeleton { display: grid; gap: var(--space-3); }
.ui-skeleton > span { display: block; border-radius: var(--radius-sm); background: var(--color-surface-strong); animation: ui-skeleton-pulse 1.5s ease-in-out infinite; }
.ui-skeleton__text { height: 0.875rem; }
.ui-skeleton__text:last-child:not(:first-child) { width: 60%; }
.ui-skeleton__block { height: 7rem; }
.ui-skeleton > .ui-skeleton__circle { width: 2.5rem; height: 2.5rem; border-radius: var(--radius-circle); }
@keyframes ui-skeleton-pulse { 50% { opacity: 0.5; } }
</style>
