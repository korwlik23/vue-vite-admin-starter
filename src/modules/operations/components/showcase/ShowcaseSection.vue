<script setup lang="ts">
/** One named part of the components page. The heading is the target of the links at the top. */
defineProps<{ id: string; title: string }>();
</script>

<template>
  <section
    :id="id"
    class="showcase-section"
    :aria-labelledby="`${id}-title`"
  >
    <h2 :id="`${id}-title`">
      {{ title }}
    </h2>
    <div class="showcase-grid">
      <slot />
    </div>
    <slot name="wide" />
  </section>
</template>

<style scoped>
.showcase-section { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-4); }
.showcase-section > h2 { margin: var(--space-4) 0 0; font-size: var(--text-xl); }
/* Two balanced columns: short cards stack under each other instead of leaving gaps. */
.showcase-grid { column-count: 2; column-gap: var(--space-4); }
.showcase-grid > :deep(.ui-card) { break-inside: avoid; margin-bottom: var(--space-4); }
@media (max-width: 48rem) { .showcase-grid { column-count: 1; } }
</style>
