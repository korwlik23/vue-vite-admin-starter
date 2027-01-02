<script setup lang="ts">
/** Facts about one record, as label and value pairs. A slot named after an item's id replaces its value. */
defineProps<{ items: readonly { id: string; label: string; value?: string }[] }>();
</script>

<template>
  <dl class="ui-description-list">
    <div
      v-for="item in items"
      :key="item.id"
    >
      <dt>{{ item.label }}</dt><dd>
        <slot :name="item.id">
          {{ item.value || "–" }}
        </slot>
      </dd>
    </div>
  </dl>
</template>

<style scoped>
.ui-description-list { margin: 0; }
.ui-description-list > div { display: grid; grid-template-columns: minmax(7rem, 1fr) minmax(0, 2fr); align-items: center; gap: var(--space-4); padding-block: var(--space-3); }
.ui-description-list > div + div { border-top: 1px solid var(--color-border); }
.ui-description-list dt { color: var(--color-text-muted); font-size: var(--text-sm); }
.ui-description-list dd { margin: 0; overflow-wrap: anywhere; }
</style>
