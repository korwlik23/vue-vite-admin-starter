<script setup lang="ts">
import { PinInputInput, PinInputRoot } from "reka-ui";
import { ref, watch } from "vue";

import { useI18n } from "@/i18n/i18n";

/** One box per digit for a sign-in code. Pasting the whole code fills every box. A box left empty in the middle stays empty. */
const props = withDefaults(defineProps<{ modelValue: string; id: string; length?: number; disabled?: boolean; invalid?: boolean }>(), { length: 6, disabled: false, invalid: false });
const emit = defineEmits<{ "update:modelValue": [value: string]; complete: [value: string] }>();
const { t } = useI18n();
// The value is plain text, which cannot hold a gap, so the boxes are kept here.
const digits = ref<number[]>([]);
watch(() => props.modelValue, (value) => {
  if (value !== digits.value.join("")) digits.value = [...value].map(Number);
}, { immediate: true });

function update(next: number[]): void {
  digits.value = [...next];
  emit("update:modelValue", next.join(""));
}
</script>

<template>
  <PinInputRoot
    :id="id"
    class="ui-pin"
    type="number"
    otp
    :model-value="digits"
    :disabled="disabled"
    @update:model-value="update"
    @complete="emit('complete', $event.join(''))"
  >
    <PinInputInput
      v-for="index in length"
      :key="index"
      class="ui-pin__box"
      :index="index - 1"
      :aria-label="t('ui.digit', { position: index, total: length })"
      :aria-invalid="invalid ? 'true' : undefined"
      :aria-describedby="invalid ? `${id}-error` : undefined"
    />
  </PinInputRoot>
</template>

<style scoped>
.ui-pin { display: flex; max-width: 100%; gap: var(--space-2); }
.ui-pin :deep(.ui-pin__box) { width: 2.75rem; min-width: 0; flex: 0 1 2.75rem; padding: 0; height: 3.25rem; border: 1px solid var(--color-border-strong); border-radius: var(--radius-md); color: var(--color-text); background: var(--color-surface); font-size: var(--text-xl); font-weight: 600; text-align: center; }
.ui-pin :deep(.ui-pin__box[aria-invalid="true"]) { border-color: var(--color-danger); }
.ui-pin :deep(.ui-pin__box:focus) { border-color: var(--color-focus); outline: none; box-shadow: var(--focus-ring); }
</style>
