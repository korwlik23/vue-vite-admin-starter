<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    modelValue?: boolean;
    id?: string;
    name?: string;
    disabled?: boolean;
    required?: boolean;
    /** Some but not all of what this box stands for is ticked. Only changes how it looks. */
    indeterminate?: boolean;
  }>(),
  {
    modelValue: false,
    id: "",
    name: "",
    disabled: false,
    required: false,
    indeterminate: false,
  },
);

const emit = defineEmits<{ "update:modelValue": [value: boolean] }>();
</script>

<template>
  <label class="ui-checkbox">
    <input
      v-bind="$attrs"
      :id="props.id || undefined"
      :name="props.name || undefined"
      type="checkbox"
      :checked="props.modelValue"
      :indeterminate.prop="props.indeterminate"
      :disabled="props.disabled"
      :required="props.required"
      @change="emit('update:modelValue', ($event.target as globalThis.HTMLInputElement).checked)"
    >
    <span><slot /></span>
  </label>
</template>

<style scoped>
.ui-checkbox {
  display: inline-flex;
  min-width: var(--control-height-md);
  min-height: var(--control-height-md);
  align-items: center;
  gap: var(--space-2);
  color: inherit;
  font: inherit;
  cursor: pointer;
}
.ui-checkbox input {
  width: 1.125rem;
  height: 1.125rem;
  flex: none;
  margin: 0;
  appearance: none;
  border: 1.5px solid var(--color-border-strong);
  border-radius: var(--radius-xs);
  background: var(--color-surface) center / 100% no-repeat;
  cursor: inherit;
}
.ui-checkbox:hover input:not(:disabled) { border-color: var(--color-action); }
.ui-checkbox input:checked { border-color: var(--color-action); background-color: var(--color-action); background-image: var(--icon-check); }
.ui-checkbox input:indeterminate { border-color: var(--color-action); background-color: var(--color-action); background-image: var(--icon-dash); }
/* High-contrast mode drops backgrounds, so fall back to the system checkbox. */
@media (forced-colors: active) { .ui-checkbox input { appearance: auto; } }
.ui-checkbox input:disabled { cursor: not-allowed; }
.ui-checkbox:has(input:disabled) { cursor: not-allowed; opacity: 0.6; }
</style>
