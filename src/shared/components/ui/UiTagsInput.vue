<script setup lang="ts">
import { X } from "@lucide/vue";
import { TagsInputInput, TagsInputItem, TagsInputItemDelete, TagsInputItemText, TagsInputRoot } from "reka-ui";

import { useI18n } from "@/i18n/i18n";

/** Free-form tags. Enter or a comma adds one, Backspace removes the last, and repeats are ignored. */
withDefaults(defineProps<{ modelValue: readonly string[]; id: string; placeholder?: string; max?: number; disabled?: boolean; invalid?: boolean }>(), { placeholder: "", max: 0, disabled: false, invalid: false });
const emit = defineEmits<{ "update:modelValue": [value: string[]] }>();
const { t } = useI18n();
</script>

<template>
  <TagsInputRoot
    :id="id"
    class="ui-tags"
    :model-value="[...modelValue]"
    :max="max"
    :disabled="disabled"
    add-on-paste
    add-on-blur
    @update:model-value="emit('update:modelValue', $event.map(String))"
  >
    <TagsInputItem
      v-for="tag in modelValue"
      :key="tag"
      class="ui-tags__item"
      :value="tag"
    >
      <TagsInputItemText />
      <TagsInputItemDelete
        class="ui-tags__remove"
        :aria-label="t('ui.remove', { name: tag })"
        :aria-labelledby="undefined"
      >
        <X
          :size="14"
          aria-hidden="true"
        />
      </TagsInputItemDelete>
    </TagsInputItem>
    <TagsInputInput
      class="ui-tags__input"
      :placeholder="modelValue.length === 0 ? placeholder : ''"
      :aria-invalid="invalid ? 'true' : undefined"
      :aria-describedby="invalid ? `${id}-error` : undefined"
    />
  </TagsInputRoot>
</template>

<style scoped>
.ui-tags { display: flex; min-height: var(--control-height-md); flex-wrap: wrap; align-items: center; gap: var(--space-1); padding: var(--space-1) var(--space-2); border: 1px solid var(--color-border-strong); border-radius: var(--radius-md); background: var(--color-surface); }
.ui-tags:has([aria-invalid="true"]) { border-color: var(--color-danger); }
.ui-tags:focus-within { border-color: var(--color-focus); box-shadow: var(--focus-ring); }
.ui-tags :deep(.ui-tags__item) { display: inline-flex; min-height: 2rem; align-items: center; padding-inline-start: var(--space-3); border-radius: var(--radius-sm); color: var(--color-action); background: var(--color-action-soft); font-size: var(--text-sm); font-weight: 500; }
.ui-tags :deep(.ui-tags__item[data-state="active"]) { background: var(--color-action-soft-hover); }
.ui-tags :deep(.ui-tags__remove) { display: grid; width: 2rem; height: 2rem; place-items: center; border: 0; border-radius: var(--radius-sm); color: inherit; background: transparent; cursor: pointer; }
.ui-tags :deep(.ui-tags__remove:hover) { background: var(--color-action-soft-hover); }
.ui-tags :deep(.ui-tags__input) { min-width: 6rem; min-height: 2rem; flex: 1; padding-inline: var(--space-1); border: 0; color: var(--color-text); background: transparent; outline: none; }
.ui-tags :deep(.ui-tags__input::placeholder) { color: var(--color-text-subtle); opacity: 1; }
</style>
