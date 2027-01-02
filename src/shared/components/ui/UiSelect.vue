<script setup lang="ts">
const props = withDefaults(
  defineProps<{ modelValue?: string | number; disabled?: boolean; invalid?: boolean }>(),
  { modelValue: "", disabled: false, invalid: false },
);
const emit = defineEmits<{ "update:modelValue": [value: string | number] }>();

function selectedValue(event: globalThis.Event): string | number {
  const select = event.target as globalThis.HTMLSelectElement;
  const option = select.selectedOptions[0] as (globalThis.HTMLOptionElement & { _value?: unknown }) | undefined;
  const value = option?._value;
  return typeof value === "string" || typeof value === "number"
    ? value
    : select.value;
}
</script>

<template>
  <select
    v-bind="$attrs"
    :value="props.modelValue"
    :disabled="props.disabled"
    :aria-invalid="props.invalid ? 'true' : undefined"
    :class="['ui-select', { 'ui-select--invalid': props.invalid }]"
    @change="emit('update:modelValue', selectedValue($event))"
  >
    <slot />
  </select>
</template>

<style scoped>
.ui-select {
  width: 100%;
  min-height: var(--control-height-md);
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-md);
  padding: var(--space-2) var(--space-10) var(--space-2) var(--space-3);
  appearance: none;
  color: var(--color-text);
  background: var(--color-surface) var(--icon-chevron) no-repeat right var(--space-3) center;
  font: inherit;
}
.ui-select:hover:not(:disabled, :focus-visible) { border-color: var(--color-text-subtle); }
.ui-select:focus-visible { border-color: var(--color-focus); outline: none; box-shadow: var(--focus-ring); }
.ui-select:disabled { cursor: not-allowed; opacity: 0.6; background-color: var(--color-surface-subtle); }
.ui-select--invalid, .ui-select--invalid:hover:not(:disabled, :focus-visible) { border-color: var(--color-danger); }
/* iOS zooms into fields with text under 16px. */
@media (max-width: 63.99rem) { .ui-select { font-size: max(1rem, 16px); } }
/*
 * Computers: the open list looks like UiCombobox and UiMenu. It is still the browser's own select, so the keyboard,
 * forms and screen readers work as before. Browsers without this feature, and phones, show their own list.
 */
@supports (appearance: base-select) {
  @media (min-width: 64rem) {
    .ui-select,
    .ui-select::picker(select) { appearance: base-select; }
    .ui-select { align-items: center; }
    .ui-select::picker-icon { display: none; }
    .ui-select::picker(select) { position-try-order: normal; max-height: 18rem; margin-block: 6px; padding: var(--space-1); border: 1px solid var(--color-border); border-radius: var(--radius-lg); color: var(--color-text); background: var(--color-surface); box-shadow: var(--shadow-overlay); }
    .ui-select :slotted(option) { display: flex; min-height: 2.5rem; align-items: center; gap: var(--space-3); padding: var(--space-1) var(--space-3); border-radius: var(--radius-md); font-size: 0.9375rem; font-weight: 400; cursor: pointer; }
    .ui-select :slotted(option:hover),
    .ui-select :slotted(option:focus-visible) { outline: none; background: var(--color-surface-strong); }
    .ui-select :slotted(option:checked) { color: var(--color-action); font-weight: 600; }
    .ui-select :slotted(option:disabled) { cursor: not-allowed; opacity: 0.5; }
    .ui-select :slotted(option)::checkmark { order: 1; margin-inline-start: auto; }
  }
}
</style>
