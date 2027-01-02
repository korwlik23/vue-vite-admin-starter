<script setup lang="ts">
/** The left of the desktop header: which section and screen this is. Phones have CompactNavContext instead. */
defineProps<{ section: string; page: string }>();
</script>

<template>
  <p class="desktop-nav">
    <span>{{ section }}</span>
    <span aria-hidden="true">/</span>
    <strong>{{ page }}</strong>
  </p>
</template>

<style scoped>
.desktop-nav { display: none; align-items: center; gap: var(--space-2); margin: 0; color: var(--color-text-subtle); font-size: var(--text-sm); }
.desktop-nav strong { color: var(--color-text); font-weight: 600; }
@media (min-width: 64rem) { .desktop-nav { display: flex; } }
</style>
