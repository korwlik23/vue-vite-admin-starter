<script setup lang="ts">
import { Check, ChevronDown } from "@lucide/vue";
import { ComboboxAnchor, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxItemIndicator, ComboboxPortal, ComboboxRoot, ComboboxTrigger } from "reka-ui";

import { useI18n } from "@/i18n/i18n";
import "@/shared/components/ui/overlay.css";

/** A select you can type in, for lists too long to scroll. For under about ten choices use UiSelect. */
const props = withDefaults(defineProps<{ modelValue: string; options: readonly { value: string; label: string; hint?: string }[]; id: string; placeholder?: string; disabled?: boolean; invalid?: boolean }>(), { placeholder: "", disabled: false, invalid: false });
const emit = defineEmits<{ "update:modelValue": [value: string] }>();
const { t } = useI18n();
const labelOf = (value: unknown) => props.options.find((option) => option.value === value)?.label ?? "";
</script>

<template>
  <ComboboxRoot
    class="ui-combobox"
    :model-value="modelValue"
    :disabled="disabled"
    open-on-click
    @update:model-value="emit('update:modelValue', String($event ?? ''))"
  >
    <ComboboxAnchor class="ui-combobox__anchor">
      <ComboboxInput
        :id="id"
        class="ui-combobox__input"
        :display-value="labelOf"
        :placeholder="placeholder"
        autocomplete="off"
        :aria-invalid="invalid ? 'true' : undefined"
        :aria-describedby="invalid ? `${id}-error` : undefined"
      />
      <ComboboxTrigger
        class="ui-combobox__trigger"
        :aria-label="t('ui.show_options')"
      >
        <ChevronDown
          :size="18"
          aria-hidden="true"
        />
      </ComboboxTrigger>
    </ComboboxAnchor>
    <ComboboxPortal>
      <ComboboxContent
        class="ui-popup ui-combobox__content"
        position="popper"
        :side-offset="6"
        :collision-padding="8"
      >
        <ComboboxEmpty class="ui-combobox__empty">
          {{ t("ui.no_results") }}
        </ComboboxEmpty>
        <ComboboxItem
          v-for="option in options"
          :key="option.value"
          class="ui-popup__item"
          :value="option.value"
          :text-value="`${option.label} ${option.hint ?? ''}`"
        >
          <span class="ui-combobox__label">{{ option.label }}</span>
          <span
            v-if="option.hint"
            class="ui-combobox__hint"
          >{{ option.hint }}</span>
          <ComboboxItemIndicator>
            <Check
              :size="16"
              aria-hidden="true"
            />
          </ComboboxItemIndicator>
        </ComboboxItem>
      </ComboboxContent>
    </ComboboxPortal>
  </ComboboxRoot>
</template>

<style>
.ui-combobox__anchor { position: relative; display: block; }
.ui-combobox__input { width: 100%; min-height: var(--control-height-md); padding: var(--space-2) 2.75rem var(--space-2) var(--space-3); border: 1px solid var(--color-border-strong); border-radius: var(--radius-md); color: var(--color-text); background: var(--color-surface); }
.ui-combobox__input::placeholder { color: var(--color-text-subtle); opacity: 1; }
.ui-combobox__input[aria-invalid="true"] { border-color: var(--color-danger); }
.ui-combobox__input:focus-visible { border-color: var(--color-focus); outline: none; box-shadow: var(--focus-ring); }
.ui-combobox__trigger { position: absolute; inset-block: 0; inset-inline-end: 0; display: grid; width: 2.75rem; place-items: center; border: 0; color: var(--color-text-muted); background: transparent; cursor: pointer; }
.ui-combobox__content { width: var(--reka-combobox-trigger-width); min-width: 12rem; max-height: min(18rem, var(--reka-combobox-content-available-height)); overflow-y: auto; }
.ui-combobox__label { flex: 1; }
.ui-combobox__hint { color: var(--color-text-subtle); font-size: 0.8125rem; }
.ui-combobox__content .ui-popup__item[data-state="checked"] { color: var(--color-action); font-weight: 600; }
.ui-combobox__content .ui-popup__item[data-state="checked"] svg { color: var(--color-action); }
.ui-combobox__empty { padding: var(--space-3); color: var(--color-text-muted); font-size: var(--text-sm); text-align: center; }
</style>
