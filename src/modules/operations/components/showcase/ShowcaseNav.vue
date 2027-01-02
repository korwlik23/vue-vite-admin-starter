<script setup lang="ts">
import { RouterLink } from "vue-router";

/** Links to each part of the components page; stays in view while scrolling. */
defineProps<{ label: string; items: readonly { id: string; label: string }[] }>();
</script>

<template>
  <nav
    class="showcase-nav"
    :aria-label="label"
  >
    <RouterLink
      v-for="item in items"
      :key="item.id"
      :to="{ hash: `#${item.id}` }"
    >
      {{ item.label }}
    </RouterLink>
  </nav>
</template>

<style scoped>
.showcase-nav { position: sticky; top: var(--header-height); z-index: 10; display: flex; gap: var(--space-1); overflow-x: auto; padding-block: var(--space-1); border-bottom: 1px solid var(--color-border); background: var(--color-canvas); scrollbar-width: none; }
.showcase-nav a { display: inline-flex; min-width: 2.75rem; min-height: 2.75rem; flex: none; align-items: center; justify-content: center; padding-inline: var(--space-3); border-radius: var(--radius-md); color: var(--color-text-muted); font-size: 0.9375rem; font-weight: 600; text-decoration: none; }
.showcase-nav a:hover { color: var(--color-text); background: var(--color-surface-strong); }
.showcase-nav a:focus-visible { outline-offset: -3px; }
</style>
