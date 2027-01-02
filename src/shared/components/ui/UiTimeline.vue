<script setup lang="ts">
/** What happened, in order, newest first. `datetime` is the machine-readable time behind the text. */
defineProps<{ items: readonly { id: string; title: string; time: string; datetime?: string; description?: string; tone?: "neutral" | "success" | "warning" | "danger" }[] }>();
</script>

<template>
  <ol class="ui-timeline">
    <li
      v-for="item in items"
      :key="item.id"
      :class="`ui-timeline__item--${item.tone ?? 'neutral'}`"
    >
      <div class="ui-timeline__head">
        <strong>{{ item.title }}</strong><time :datetime="item.datetime">{{ item.time }}</time>
      </div>
      <p v-if="item.description">
        {{ item.description }}
      </p>
    </li>
  </ol>
</template>

<style scoped>
.ui-timeline { margin: 0; padding: 0; list-style: none; }
.ui-timeline li { position: relative; padding: 0 0 var(--space-5) var(--space-6); }
.ui-timeline li:last-child { padding-bottom: 0; }
.ui-timeline li::before { position: absolute; top: 0.4rem; inset-inline-start: 0; width: 0.75rem; height: 0.75rem; border: 3px solid var(--color-action); border-radius: var(--radius-circle); background: var(--color-surface); content: ""; }
.ui-timeline li:not(:last-child)::after { position: absolute; inset-block: 1.4rem -0.15rem; inset-inline-start: calc(0.375rem - 1px); width: 2px; background: var(--color-border); content: ""; }
.ui-timeline .ui-timeline__item--success::before { border-color: var(--color-success); }
.ui-timeline .ui-timeline__item--warning::before { border-color: var(--color-warning); }
.ui-timeline .ui-timeline__item--danger::before { border-color: var(--color-danger); }
.ui-timeline__head { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0 var(--space-4); }
.ui-timeline__head strong { font-size: 0.9375rem; font-weight: 600; }
.ui-timeline time { color: var(--color-text-subtle); font-size: 0.8125rem; }
.ui-timeline p { margin: 2px 0 0; color: var(--color-text-muted); font-size: var(--text-sm); }
</style>
