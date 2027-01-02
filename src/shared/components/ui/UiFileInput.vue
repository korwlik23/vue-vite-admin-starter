<script setup lang="ts">
import { Paperclip } from "@lucide/vue";
import { ref } from "vue";

import { useI18n } from "@/i18n/i18n";

/**
 * The browser's own file input, invisible on top of our text: browsers write "Choose File" in their
 * own language, not the admin's. Clicking, dropping, the keyboard and labels all still reach the input.
 */
defineOptions({ inheritAttrs: false });
withDefaults(
  defineProps<{
    id?: string;
    name?: string;
    accept?: string;
    disabled?: boolean;
    multiple?: boolean;
    invalid?: boolean;
  }>(),
  { id: "", name: "", accept: "", disabled: false, multiple: false, invalid: false },
);
const emit = defineEmits<{
  change: [event: globalThis.Event];
}>();
const { t } = useI18n();
const chosen = ref("");

/** Read after the parent has handled the event, because it may take the file and clear the input. */
function onChange(event: globalThis.Event): void {
  const input = event.target as globalThis.HTMLInputElement;
  emit("change", event);
  chosen.value = [...(input.files ?? [])].map((file) => file.name).join(", ");
}
</script>

<template>
  <div class="ui-file-input">
    <input
      v-bind="$attrs"
      :id="id"
      :aria-describedby="invalid ? `${id}-error` : ($attrs['aria-describedby'] as string | undefined)"
      :aria-invalid="invalid ? 'true' : undefined"
      :name="name"
      type="file"
      :accept="accept"
      :disabled="disabled"
      :multiple="multiple"
      @change="onChange"
    >
    <span class="ui-file-input__button"><Paperclip
      :size="16"
      aria-hidden="true"
    />{{ t("ui.choose_file") }}</span>
    <span class="ui-file-input__name">{{ chosen || t("ui.no_file") }}</span>
  </div>
</template>

<style scoped>
.ui-file-input { position: relative; display: flex; min-height: var(--control-height-md); align-items: center; gap: var(--space-3); padding: var(--space-1) var(--space-3) var(--space-1) var(--space-1); border: 1px solid var(--color-border-strong); border-radius: var(--radius-md); background: var(--color-surface); font-size: 0.9375rem; font-weight: 400; }
.ui-file-input input { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; }
.ui-file-input__button { display: inline-flex; min-height: 2.125rem; flex: none; align-items: center; gap: var(--space-2); padding-inline: var(--space-3); border-radius: var(--radius-sm); color: var(--color-action); background: var(--color-action-soft); font-size: var(--text-sm); font-weight: 600; }
.ui-file-input__name { overflow: hidden; min-width: 0; color: var(--color-text-muted); text-overflow: ellipsis; white-space: nowrap; }
.ui-file-input:hover:not(:has(input:disabled)) .ui-file-input__button { background: var(--color-action-soft-hover); }
.ui-file-input:has([aria-invalid="true"]) { border-color: var(--color-danger); }
.ui-file-input:focus-within { border-color: var(--color-focus); box-shadow: var(--focus-ring); }
.ui-file-input:has(input:disabled) { opacity: 0.6; background: var(--color-surface-subtle); }
.ui-file-input input:disabled { cursor: not-allowed; }
</style>
