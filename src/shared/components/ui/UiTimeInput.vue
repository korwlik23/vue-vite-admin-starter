<script setup lang="ts">
import { computed } from "vue";

import { useI18n } from "@/i18n/i18n";
import UiSelect from "@/shared/components/ui/UiSelect.vue";

/** A 24-hour time from two lists. The value is "HH:MM", or "" when nothing is chosen. */
const props = withDefaults(defineProps<{ modelValue: string; id: string; label?: string; minuteStep?: number; disabled?: boolean; invalid?: boolean }>(), { label: "", minuteStep: 5, disabled: false, invalid: false });
const emit = defineEmits<{ "update:modelValue": [value: string] }>();
const { t } = useI18n();
const pad = (value: number) => String(value).padStart(2, "0");
const hours = Array.from({ length: 24 }, (_, hour) => pad(hour));
const parts = computed(() => {
  const [hour = "", minute = ""] = props.modelValue.split(":");
  return { hour, minute };
});
// A stored minute that is off the step stays in the list, so opening a form never changes it.
const minutes = computed(() => {
  const steps = Array.from({ length: 60 }, (_, minute) => minute).filter((minute) => minute % props.minuteStep === 0).map(pad);
  return [...new Set([...steps, ...(parts.value.minute ? [parts.value.minute] : [])])].sort();
});
const describedBy = computed(() => (props.invalid ? `${props.id}-error` : undefined));
</script>

<template>
  <div
    class="ui-time"
    role="group"
    :aria-label="label || t('ui.time')"
  >
    <UiSelect
      :id="id"
      :model-value="parts.hour"
      :disabled="disabled"
      :invalid="invalid"
      :aria-label="t('ui.hour')"
      :aria-describedby="describedBy"
      @update:model-value="emit('update:modelValue', `${$event}:${parts.minute || '00'}`)"
    >
      <option
        value=""
        disabled
      >
        --
      </option>
      <option
        v-for="hour in hours"
        :key="hour"
        :value="hour"
      >
        {{ hour }}
      </option>
    </UiSelect>
    <span aria-hidden="true">:</span>
    <UiSelect
      :model-value="parts.minute"
      :disabled="disabled || !parts.hour"
      :invalid="invalid"
      :aria-label="t('ui.minute')"
      :aria-describedby="describedBy"
      @update:model-value="emit('update:modelValue', `${parts.hour}:${$event}`)"
    >
      <option
        v-if="!parts.minute"
        value=""
        disabled
      >
        --
      </option>
      <option
        v-for="minute in minutes"
        :key="minute"
        :value="minute"
      >
        {{ minute }}
      </option>
    </UiSelect>
  </div>
</template>

<style scoped>
.ui-time { display: inline-flex; align-items: center; justify-self: start; gap: var(--space-1); color: var(--color-text-muted); }
.ui-time :deep(.ui-select) { width: 5rem; font-variant-numeric: tabular-nums; }
</style>
