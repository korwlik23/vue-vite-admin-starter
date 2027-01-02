<script setup lang="ts">
import { SliderRange, SliderRoot, SliderThumb, SliderTrack } from "reka-ui";

/** Picks a rough value by dragging. Shows the number, because the position alone is hard to read. */
withDefaults(defineProps<{ modelValue: number; label: string; min?: number; max?: number; step?: number; unit?: string; disabled?: boolean }>(), { min: 0, max: 100, step: 1, unit: "", disabled: false });
const emit = defineEmits<{ "update:modelValue": [value: number] }>();
</script>

<template>
  <div class="ui-slider">
    <SliderRoot
      class="ui-slider__root"
      :model-value="[modelValue]"
      :min="min"
      :max="max"
      :step="step"
      :disabled="disabled"
      @update:model-value="(value) => { const next = value?.[0]; if (next !== undefined) emit('update:modelValue', next); }"
    >
      <SliderTrack class="ui-slider__track">
        <SliderRange class="ui-slider__range" />
      </SliderTrack>
      <SliderThumb
        class="ui-slider__thumb"
        :aria-label="label"
        :aria-valuetext="`${modelValue}${unit}`"
      />
    </SliderRoot>
    <output>{{ modelValue }}{{ unit }}</output>
  </div>
</template>

<style scoped>
.ui-slider { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: var(--space-4); }
.ui-slider output { min-width: 3rem; font-variant-numeric: tabular-nums; font-weight: 600; text-align: end; }
.ui-slider :deep(.ui-slider__root) { position: relative; display: flex; height: 2.75rem; align-items: center; cursor: pointer; touch-action: none; user-select: none; }
.ui-slider :deep(.ui-slider__root[data-disabled]) { cursor: not-allowed; opacity: 0.5; }
.ui-slider :deep(.ui-slider__track) { position: relative; height: 0.375rem; flex: 1; border-radius: var(--radius-pill); background: var(--color-surface-strong); }
.ui-slider :deep(.ui-slider__range) { position: absolute; height: 100%; border-radius: var(--radius-pill); background: var(--color-action); }
.ui-slider :deep(.ui-slider__thumb) { display: block; width: 1.25rem; height: 1.25rem; border: 2px solid var(--color-action); border-radius: var(--radius-circle); background: var(--color-surface); box-shadow: var(--shadow-control); }
</style>
