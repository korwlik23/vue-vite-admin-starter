<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    modelValue?: string;
    value: string;
    name?: string;
    disabled?: boolean;
  }>(),
  {
    modelValue: "",
    name: "",
    disabled: false,
  },
);

const emit = defineEmits<{ "update:modelValue": [value: string] }>();
</script>

<template>
  <label class="ui-radio">
    <input
      v-bind="$attrs"
      :name="props.name || undefined"
      type="radio"
      :value="props.value"
      :checked="props.modelValue === props.value"
      :disabled="props.disabled"
      @change="emit('update:modelValue', props.value)"
    >
    <span><slot /></span>
  </label>
</template>

<style scoped>
.ui-radio {
  display: inline-flex;
  min-height: var(--control-height-md);
  align-items: center;
  gap: var(--space-2);
  color: inherit;
  font: inherit;
  cursor: pointer;
}
.ui-radio input { width: 1.125rem; height: 1.125rem; flex: none; margin: 0; appearance: none; border: 1.5px solid var(--color-border-strong); border-radius: var(--radius-circle); background: var(--color-surface); cursor: inherit; }
.ui-radio:hover input:not(:disabled) { border-color: var(--color-action); }
.ui-radio input:checked { border: 0.3125rem solid var(--color-action); }
@media (forced-colors: active) { .ui-radio input { appearance: auto; } }
.ui-radio input:disabled { cursor: not-allowed; }
.ui-radio:has(input:disabled) { cursor: not-allowed; opacity: 0.6; }
</style>
