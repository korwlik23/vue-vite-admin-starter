<script setup lang="ts">
import { Minus, Plus } from "@lucide/vue";
import { NumberFieldDecrement, NumberFieldIncrement, NumberFieldInput, NumberFieldRoot } from "reka-ui";
import { computed, nextTick, ref, watch } from "vue";

import { useI18n } from "@/i18n/i18n";

/**
 * A number with minus and plus buttons. Arrow keys work too, and the value never leaves min–max.
 * Leaving the box empty brings the last number back, so what is shown is always what is saved.
 */
const props = withDefaults(defineProps<{ modelValue: number; id: string; min?: number | undefined; max?: number | undefined; step?: number; disabled?: boolean; invalid?: boolean }>(), { min: undefined, max: undefined, step: 1, disabled: false, invalid: false });
const emit = defineEmits<{ "update:modelValue": [value: number] }>();
const { t } = useI18n();
const limits = computed(() => ({
  ...(props.min === undefined ? {} : { min: props.min }),
  ...(props.max === undefined ? {} : { max: props.max }),
}));
const shown = ref<number | null>(props.modelValue);
watch(() => props.modelValue, (value) => { shown.value = value; });

async function update(value: number | undefined): Promise<void> {
  if (value !== undefined && Number.isFinite(value)) {
    emit("update:modelValue", value);
    return;
  }
  shown.value = null;
  await nextTick();
  shown.value = props.modelValue;
}
</script>

<template>
  <NumberFieldRoot
    :id="id"
    class="ui-number"
    :model-value="shown"
    v-bind="limits"
    :step="step"
    :disabled="disabled"
    @update:model-value="update"
  >
    <NumberFieldDecrement
      class="ui-number__button"
      :aria-label="t('ui.decrease')"
    >
      <Minus
        :size="16"
        aria-hidden="true"
      />
    </NumberFieldDecrement>
    <NumberFieldInput
      class="ui-number__input"
      :aria-invalid="invalid ? 'true' : undefined"
      :aria-describedby="invalid ? `${id}-error` : undefined"
    />
    <NumberFieldIncrement
      class="ui-number__button"
      :aria-label="t('ui.increase')"
    >
      <Plus
        :size="16"
        aria-hidden="true"
      />
    </NumberFieldIncrement>
  </NumberFieldRoot>
</template>

<style scoped>
.ui-number { display: inline-flex; justify-self: start; border: 1px solid var(--color-border-strong); border-radius: var(--radius-md); background: var(--color-surface); }
.ui-number:has([aria-invalid="true"]) { border-color: var(--color-danger); }
.ui-number:focus-within { border-color: var(--color-focus); box-shadow: var(--focus-ring); }
.ui-number__button { display: grid; width: 2.75rem; min-height: 2.625rem; flex: none; place-items: center; border: 0; border-radius: var(--radius-md); color: var(--color-text-muted); background: transparent; cursor: pointer; }
.ui-number__button:hover:not(:disabled) { color: var(--color-text); background: var(--color-surface-strong); }
.ui-number__button:disabled { cursor: not-allowed; opacity: 0.4; }
.ui-number__input { width: 5rem; border: 0; border-inline: 1px solid var(--color-border); color: var(--color-text); background: transparent; font-variant-numeric: tabular-nums; text-align: center; outline: none; }
</style>
