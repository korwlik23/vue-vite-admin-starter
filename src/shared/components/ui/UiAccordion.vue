<script setup lang="ts">
import { ChevronDown } from "@lucide/vue";
import { useId } from "vue";

/** Questions or settings that open in place. Native <details>, so the browser's find-in-page reaches closed panels. A slot named after an item's id replaces its text. */
withDefaults(defineProps<{ items: readonly { id: string; title: string; text?: string }[]; single?: boolean; openId?: string }>(), { single: false, openId: "" });
const group = useId();
</script>

<template>
  <div class="ui-accordion">
    <details
      v-for="item in items"
      :key="item.id"
      :name="single ? group : undefined"
      :open="item.id === openId"
    >
      <summary>
        {{ item.title }}<ChevronDown
          :size="18"
          aria-hidden="true"
        />
      </summary>
      <div class="ui-accordion__panel">
        <slot :name="item.id">
          {{ item.text }}
        </slot>
      </div>
    </details>
  </div>
</template>

<style scoped>
.ui-accordion { overflow: hidden; border: 1px solid var(--color-border); border-radius: var(--radius-lg); background: var(--color-surface); }
.ui-accordion details + details { border-top: 1px solid var(--color-border); }
.ui-accordion summary { display: flex; min-height: 3rem; align-items: center; justify-content: space-between; gap: var(--space-4); padding: var(--space-2) var(--space-4); font-weight: 600; list-style: none; cursor: pointer; }
.ui-accordion summary::-webkit-details-marker { display: none; }
.ui-accordion summary:hover { background: var(--color-surface-subtle); }
.ui-accordion summary:focus-visible { outline-offset: -3px; }
.ui-accordion summary svg { flex: none; color: var(--color-text-subtle); transition: transform var(--motion-fast) var(--ease-standard); }
.ui-accordion details[open] summary svg { transform: rotate(180deg); }
.ui-accordion__panel { padding: 0 var(--space-4) var(--space-4); color: var(--color-text-muted); }
</style>
