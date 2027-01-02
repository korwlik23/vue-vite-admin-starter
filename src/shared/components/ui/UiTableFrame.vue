<script setup lang="ts">
import { onMounted, onUpdated, ref } from "vue";

/**
 * Scroll frame for a data table. With `stack`, phones and tablets show each row as an iOS list row:
 * the row header (or, without one, the first cell) on top, the other cells wrapped beneath it, each
 * captioned with its column heading. A cell marked `data-stack="actions"` takes its own line.
 */
const props = withDefaults(defineProps<{ stack?: boolean }>(), { stack: false });
const frame = ref<globalThis.HTMLElement>();

/** Copies each visible column heading onto its cells as `data-label`, which the stacked layout shows as a caption. */
function labelCells(): void {
  const table = frame.value?.querySelector("table");
  if (!props.stack || !table) return;
  const headings = [...table.querySelectorAll("thead th")].map((th) => {
    const hidden = [...th.querySelectorAll(".sr-only")].reduce((text, node) => text + (node.textContent ?? ""), "");
    return (th.textContent ?? "").replace(hidden, "").trim();
  });
  for (const row of table.querySelectorAll("tbody tr")) {
    [...row.children].forEach((cell, index) => {
      const heading = headings[index];
      if (cell.tagName === "TD" && heading && !cell.hasAttribute("data-stack")) cell.setAttribute("data-label", heading);
    });
  }
}

onMounted(labelCells);
onUpdated(labelCells);
</script>

<template>
  <div
    ref="frame"
    class="ui-table-frame"
    :class="{ 'ui-table-frame--stack': stack }"
  >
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
  box-shadow: var(--shadow-surface);
}
.ui-table-frame :deep(table) { width: 100%; border-collapse: collapse; }
.ui-table-frame :deep(caption) { padding: var(--space-3); color: var(--color-text-muted); text-align: start; }
.ui-table-frame :deep(th),
.ui-table-frame :deep(td) { padding: var(--space-3) var(--space-4); border-bottom: 1px solid var(--color-border); text-align: start; vertical-align: middle; }
.ui-table-frame :deep(thead th) { background: var(--color-surface-subtle); color: var(--color-text-muted); font-size: 0.8125rem; font-weight: 600; white-space: nowrap; }
.ui-table-frame :deep(td) { font-variant-numeric: tabular-nums; }
.ui-table-frame :deep(td[data-stack="actions"]) { text-align: end; white-space: nowrap; }
.ui-table-frame :deep(tbody tr:hover) { background: var(--color-surface-subtle); }
/* Row headers label a record, not a column: keep their real casing (keys and codes are case-sensitive). */
.ui-table-frame :deep(tbody th) { color: var(--color-text); }
.ui-table-frame :deep(tbody tr:last-child > *) { border-bottom: 0; }

@media (max-width: 63.99rem) {
  .ui-table-frame { border: 0; box-shadow: none; }
  .ui-table-frame--stack { overflow-x: visible; }
  /* Column headings stay for screen readers; each cell is captioned visually instead. */
  .ui-table-frame--stack :deep(thead) {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  .ui-table-frame--stack :deep(table),
  .ui-table-frame--stack :deep(tbody) { display: block; }
  .ui-table-frame--stack :deep(tbody tr) {
    position: relative;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-2) var(--space-4);
    padding: var(--space-3) var(--space-4);
  }
  .ui-table-frame--stack :deep(tbody tr + tr)::before {
    position: absolute;
    top: 0;
    inset-inline: var(--space-4) 0;
    border-top: 0.5px solid var(--color-separator);
    content: "";
  }
  .ui-table-frame--stack :deep(tbody th),
  .ui-table-frame--stack :deep(tbody td) {
    display: block;
    padding: 0;
    border: 0;
  }
  .ui-table-frame--stack :deep(tbody th[scope="row"]),
  .ui-table-frame--stack :deep(tbody tr:not(:has(th[scope="row"])) > td:first-child) {
    flex: 1 0 100%;
    order: -1;
    font-size: var(--text-base);
    font-weight: 500;
  }
  .ui-table-frame--stack :deep(tbody tr:not(:has(th[scope="row"])) > td:first-child)::before { display: none; }
  /* A tick box stays beside the row title. */
  .ui-table-frame--stack :deep(td[data-stack="check"]) { order: -2; margin-inline-end: calc(var(--space-4) * -1); }
  .ui-table-frame--stack :deep(tr:has(td[data-stack="check"]) > th[scope="row"]) { flex-basis: calc(100% - 4rem); }
  .ui-table-frame--stack :deep(td[data-label])::before {
    display: block;
    color: var(--color-text-muted);
    font-size: var(--text-xs);
    content: attr(data-label);
  }
  .ui-table-frame--stack :deep(td[data-stack="actions"]) {
    display: flex;
    flex: 1 0 100%;
    justify-content: flex-start;
    gap: var(--space-2);
  }
  .ui-table-frame--stack :deep(td[data-stack="actions"]:empty) { display: none; }
}
</style>
