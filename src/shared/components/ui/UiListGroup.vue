<script setup lang="ts">
/**
 * An iOS inset grouped list: a small header above, rounded white rows, a footnote below.
 * Put UiListRow children inside.
 */
withDefaults(defineProps<{ header?: string; footer?: string; label?: string }>(), {
  header: "",
  footer: "",
  label: "",
});
</script>

<template>
  <section class="ui-list-group">
    <h2
      v-if="header"
      class="ui-list-group__header"
    >
      {{ header }}
    </h2>
    <ul
      class="ui-list-group__list"
      :aria-label="label || header || undefined"
    >
      <slot />
    </ul>
    <p
      v-if="footer || $slots.footer"
      class="ui-list-group__footer"
    >
      <slot name="footer">
        {{ footer }}
      </slot>
    </p>
  </section>
</template>

<style scoped>
.ui-list-group { display: grid; gap: var(--space-2); min-width: 0; }
.ui-list-group__header {
  margin: 0;
  padding-inline: var(--space-4);
  color: var(--color-text-subtle);
  font-size: 0.8125rem;
  font-weight: 400;
  text-transform: uppercase;
  letter-spacing: 0.01em;
}
.ui-list-group__list {
  margin: 0;
  padding: 0;
  overflow: hidden;
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  list-style: none;
}
.ui-list-group__footer {
  margin: 0;
  padding-inline: var(--space-4);
  color: var(--color-text-subtle);
  font-size: 0.8125rem;
  line-height: 1.4;
}
</style>
