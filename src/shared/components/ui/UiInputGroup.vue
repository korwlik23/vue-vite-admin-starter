<script setup lang="ts">
/** Fixed text before or after an input, such as "https://" or "MB". Put one UiInput in the slot. */
withDefaults(defineProps<{ prefix?: string; suffix?: string }>(), { prefix: "", suffix: "" });
</script>

<template>
  <div class="ui-input-group">
    <span
      v-if="prefix"
      class="ui-input-group__text"
    >{{ prefix }}</span>
    <slot />
    <span
      v-if="suffix"
      class="ui-input-group__text"
    >{{ suffix }}</span>
  </div>
</template>

<style scoped>
.ui-input-group { display: flex; overflow: hidden; border: 1px solid var(--color-border-strong); border-radius: var(--radius-md); background: var(--color-surface); }
.ui-input-group:focus-within { border-color: var(--color-focus); box-shadow: var(--focus-ring); }
.ui-input-group:has([aria-invalid="true"]) { border-color: var(--color-danger); }
.ui-input-group > :slotted(.ui-input) { min-width: 0; min-height: var(--control-height-md); flex: 1; border: 0; border-radius: var(--radius-xs); box-shadow: none; }
.ui-input-group__text { display: inline-flex; flex: none; align-items: center; padding-inline: var(--space-3); color: var(--color-text-muted); background: var(--color-surface-subtle); font-size: 0.9375rem; }
.ui-input-group__text:first-child { border-inline-end: 1px solid var(--color-border); }
.ui-input-group__text:last-child { border-inline-start: 1px solid var(--color-border); }
</style>
