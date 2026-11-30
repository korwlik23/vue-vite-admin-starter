<script setup lang="ts" generic="T extends string">
/** An iOS segmented control: a few mutually exclusive choices in one pill. Native radio buttons underneath. */
const props = defineProps<{
  modelValue: T;
  options: readonly { value: T; label: string }[];
  label: string;
  name: string;
}>();
const emit = defineEmits<{ "update:modelValue": [value: T] }>();
</script>

<template>
  <div
    class="ui-segmented"
    role="radiogroup"
    :aria-label="props.label"
  >
    <label
      v-for="option in props.options"
      :key="option.value"
      class="ui-segmented__option"
    >
      <input
        class="sr-only"
        type="radio"
        :name="props.name"
        :value="option.value"
        :checked="option.value === props.modelValue"
        @change="emit('update:modelValue', option.value)"
      >
      <span>{{ option.label }}</span>
    </label>
  </div>
</template>

<style scoped>
.ui-segmented {
  display: grid;
  grid-auto-columns: minmax(0, 1fr);
  grid-auto-flow: column;
  gap: 2px;
  padding: 2px;
  border-radius: var(--radius-md);
  background: var(--color-surface-strong);
}
.ui-segmented__option { position: relative; display: grid; }
.ui-segmented__option span {
  display: grid;
  min-height: 2.75rem;
  place-items: center;
  padding-inline: var(--space-2);
  border-radius: var(--radius-sm);
  color: var(--color-text);
  font-size: 0.8125rem;
  font-weight: 500;
  cursor: pointer;
}
.ui-segmented__option input:checked + span {
  background: var(--color-surface);
  box-shadow: var(--shadow-hairline);
  font-weight: 600;
}
.ui-segmented__option input:focus-visible + span { outline: 2px solid var(--color-focus); outline-offset: 1px; }
</style>
