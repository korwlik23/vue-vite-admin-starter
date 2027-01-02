<script setup lang="ts">
import { computed } from "vue";

import { useI18n } from "@/i18n/i18n";
import UiDatePicker from "@/shared/components/ui/UiDatePicker.vue";
import UiTimeInput from "@/shared/components/ui/UiTimeInput.vue";

/**
 * A day and a time in the person's own time zone. The value is "YYYY-MM-DDTHH:MM", the same as a
 * browser datetime-local field, or "" when nothing is chosen.
 */
const props = withDefaults(defineProps<{
  modelValue: string;
  id: string;
  min?: string;
  max?: string;
  minuteStep?: number;
  defaultTime?: string;
  clearable?: boolean;
  disabled?: boolean;
  invalid?: boolean;
}>(), { min: "", max: "", minuteStep: 5, defaultTime: "09:00", clearable: false, disabled: false, invalid: false });
const emit = defineEmits<{ "update:modelValue": [value: string] }>();
const { t } = useI18n();
const parts = computed(() => {
  const [day = "", time = ""] = props.modelValue.split("T");
  return { day, time: time.slice(0, 5) };
});

function update(day: string, time: string): void {
  emit("update:modelValue", day ? `${day}T${time || props.defaultTime}` : "");
}
</script>

<template>
  <div class="ui-date-time">
    <UiDatePicker
      :id="id"
      :model-value="parts.day"
      :min="min"
      :max="max"
      :clearable="clearable"
      :disabled="disabled"
      :invalid="invalid"
      @update:model-value="update($event, parts.time)"
    />
    <UiTimeInput
      :id="`${id}-time`"
      :label="t('ui.time')"
      :model-value="parts.time"
      :minute-step="minuteStep"
      :disabled="disabled || !parts.day"
      @update:model-value="update(parts.day, $event)"
    />
  </div>
</template>

<style scoped>
.ui-date-time { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); }
.ui-date-time :deep(.ui-date-box) { min-width: min(13rem, 100%); flex: 1; }
</style>
