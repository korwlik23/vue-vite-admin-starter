<script setup lang="ts">
import UiCopyButton from "@/shared/components/ui/UiCopyButton.vue";

/** A command, key or payload to copy. Long lines scroll sideways. */
defineProps<{ code: string; label: string }>();
</script>

<template>
  <div
    class="ui-code"
    role="group"
    :aria-label="label"
  >
    <pre tabindex="0"><code>{{ code }}</code></pre><UiCopyButton :value="code" />
  </div>
</template>

<style scoped>
.ui-code { display: flex; align-items: center; gap: var(--space-1); padding: var(--space-1); border: 1px solid var(--color-border); border-radius: var(--radius-lg); background: var(--color-surface-subtle); }
.ui-code pre { min-width: 0; flex: 1; margin: 0; overflow-x: auto; padding: 0.625rem var(--space-3); border-radius: var(--radius-md); font-family: var(--font-mono); font-size: 0.8125rem; line-height: 1.6; }
</style>
