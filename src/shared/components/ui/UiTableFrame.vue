<template>
  <div class="ui-table-frame">
    <slot />
  </div>
</template>

<style scoped>
.ui-table-frame {
  /* Contains absolutely positioned children (visually hidden labels), so they scroll with the table instead of widening the page. */
  position: relative;
  max-width: 100%;
  overflow-x: auto;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
}
.ui-table-frame :deep(table) { width: 100%; border-collapse: collapse; }
.ui-table-frame :deep(caption) { padding: var(--space-3); color: var(--color-text-muted); text-align: start; }
.ui-table-frame :deep(th),
.ui-table-frame :deep(td) { padding: var(--space-3); border-bottom: 1px solid var(--color-border); text-align: start; vertical-align: top; }
.ui-table-frame :deep(thead th) { color: var(--color-text-muted); font-size: var(--text-xs); text-transform: uppercase; }
/* Row headers label a record, not a column: keep their real casing (keys and codes are case-sensitive). */
.ui-table-frame :deep(tbody th) { color: var(--color-text); }
.ui-table-frame :deep(tbody tr:last-child > *) { border-bottom: 0; }
</style>
