<script setup lang="ts">
import { Search, X } from "@lucide/vue";
import { ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import UiInput from "@/shared/components/ui/UiInput.vue";

/** Search box with a magnifier and a clear button. `label` names it when there is no visible label. */
defineOptions({ inheritAttrs: false });
withDefaults(defineProps<{ modelValue: string; label: string; placeholder?: string }>(), { placeholder: "" });
const emit = defineEmits<{ "update:modelValue": [value: string] }>();
const { t } = useI18n();
const root = ref<globalThis.HTMLElement>();

/** The clear button disappears once used, so the keyboard goes back to the text box. */
function clear(): void {
  emit("update:modelValue", "");
  root.value?.querySelector("input")?.focus();
}
</script>

<template>
  <div
    ref="root"
    class="ui-search"
  >
    <Search
      class="ui-search__icon"
      :size="18"
      aria-hidden="true"
    />
    <UiInput
      v-bind="$attrs"
      type="search"
      :model-value="modelValue"
      :aria-label="label"
      :placeholder="placeholder || label"
      @update:model-value="emit('update:modelValue', $event)"
    />
    <button
      v-if="modelValue"
      type="button"
      class="ui-search__clear"
      :aria-label="t('ui.clear')"
      @click="clear"
    >
      <X
        :size="16"
        aria-hidden="true"
      />
    </button>
  </div>
</template>

<style scoped>
.ui-search { position: relative; min-width: 0; }
.ui-search :deep(.ui-input) { padding-inline: 2.5rem 2.75rem; }
.ui-search :deep(.ui-input::-webkit-search-cancel-button) { display: none; }
.ui-search__icon { position: absolute; top: 50%; inset-inline-start: var(--space-3); color: var(--color-text-subtle); transform: translateY(-50%); pointer-events: none; }
.ui-search__clear { position: absolute; inset-block: 0; inset-inline-end: 0; display: grid; width: 2.75rem; place-items: center; border: 0; border-radius: var(--radius-md); color: var(--color-text-subtle); background: transparent; cursor: pointer; }
.ui-search__clear:hover { color: var(--color-text); }
</style>
