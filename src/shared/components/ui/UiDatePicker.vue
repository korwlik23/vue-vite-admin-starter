<script setup lang="ts">
import { CalendarDays, X } from "@lucide/vue";
import { PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger } from "reka-ui";
import { computed, ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import UiCalendar from "@/shared/components/ui/UiCalendar.vue";
import "@/shared/components/ui/overlay.css";

/** Picks a day from a calendar. The value is "YYYY-MM-DD", or "" when nothing is chosen; `clearable` adds a button back to "". */
const props = withDefaults(defineProps<{ modelValue: string; id: string; min?: string; max?: string; placeholder?: string; clearable?: boolean; disabled?: boolean; invalid?: boolean }>(), { min: "", max: "", placeholder: "", clearable: false, disabled: false, invalid: false });
const emit = defineEmits<{ "update:modelValue": [value: string] }>();
const { t, formatDate } = useI18n();
const open = ref(false);
const trigger = ref<globalThis.HTMLButtonElement>();
// Noon keeps the day the same in every time zone.
const text = computed(() => (props.modelValue ? formatDate(`${props.modelValue}T12:00:00`, { dateStyle: "long" }) : ""));

function choose(value: string): void {
  emit("update:modelValue", value);
  open.value = false;
}

function clear(): void {
  emit("update:modelValue", "");
  trigger.value?.focus();
}
</script>

<template>
  <PopoverRoot v-model:open="open">
    <div class="ui-date-box">
      <PopoverTrigger as-child>
        <!-- Its own id, so the label of the surrounding UiField names this button; the day is its description. -->
        <button
          :id="id"
          ref="trigger"
          type="button"
          class="ui-date"
          :class="{ 'ui-date--empty': !text, 'ui-date--invalid': invalid }"
          :disabled="disabled"
          :aria-describedby="invalid ? `${id}-value ${id}-error` : `${id}-value`"
        >
          <span :id="`${id}-value`">{{ text || placeholder || t("ui.choose_date") }}</span>
          <CalendarDays
            :size="18"
            aria-hidden="true"
          />
        </button>
      </PopoverTrigger>
      <button
        v-if="clearable && modelValue && !disabled"
        type="button"
        class="ui-date__clear"
        :aria-label="t('ui.clear')"
        @click="clear"
      >
        <X
          :size="16"
          aria-hidden="true"
        />
      </button>
    </div>
    <PopoverPortal>
      <PopoverContent
        class="ui-popup ui-date__content"
        align="start"
        :side-offset="6"
        :collision-padding="8"
        :aria-label="t('ui.choose_date')"
        :aria-labelledby="undefined"
      >
        <UiCalendar
          :model-value="modelValue"
          :min="min"
          :max="max"
          @update:model-value="choose"
        />
      </PopoverContent>
    </PopoverPortal>
  </PopoverRoot>
</template>

<style>
.ui-date-box { position: relative; }
.ui-date { display: flex; width: 100%; min-height: var(--control-height-md); align-items: center; justify-content: space-between; gap: var(--space-3); padding: var(--space-2) var(--space-3); border: 1px solid var(--color-border-strong); border-radius: var(--radius-md); color: var(--color-text); background: var(--color-surface); text-align: start; cursor: pointer; }
.ui-date:hover:not(:disabled) { border-color: var(--color-text-subtle); }
.ui-date--invalid, .ui-date--invalid:hover:not(:disabled) { border-color: var(--color-danger); }
.ui-date:focus-visible { border-color: var(--color-focus); outline: none; box-shadow: var(--focus-ring); }
.ui-date:disabled { cursor: not-allowed; opacity: 0.6; }
.ui-date--empty span, .ui-date svg { color: var(--color-text-subtle); }
.ui-date-box:has(.ui-date__clear) .ui-date { padding-inline-end: 2.75rem; }
.ui-date-box:has(.ui-date__clear) .ui-date svg { display: none; }
.ui-date__clear { position: absolute; inset-block: 0; inset-inline-end: 0; display: grid; width: 2.75rem; place-items: center; border: 0; border-radius: var(--radius-md); color: var(--color-text-subtle); background: transparent; cursor: pointer; }
.ui-date__clear:hover { color: var(--color-text); }
.ui-date__clear:focus-visible { outline: none; box-shadow: var(--focus-ring); }
.ui-date__content { width: min(20rem, calc(100vw - 1rem)); padding: var(--space-3); }
</style>
