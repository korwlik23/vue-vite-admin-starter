<script setup lang="ts">
import { Upload } from "@lucide/vue";
import { ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import { matchesAccept } from "@/shared/components/ui/file-accept";

/** Drop files here or click to choose. Files of another type are reported through `reject`. The server must still check every file. */
const props = withDefaults(defineProps<{ id: string; accept?: string; multiple?: boolean; disabled?: boolean; hint?: string }>(), { accept: "", multiple: false, disabled: false, hint: "" });
const emit = defineEmits<{ files: [files: globalThis.File[]]; reject: [files: globalThis.File[]] }>();
const { t } = useI18n();
const over = ref(false);

function take(list: globalThis.FileList | null | undefined): void {
  over.value = false;
  if (props.disabled || !list) return;
  const all = [...list].slice(0, props.multiple ? undefined : 1);
  const good = all.filter((file) => matchesAccept(file, props.accept));
  const bad = all.filter((file) => !good.includes(file));
  if (good.length > 0) emit("files", good);
  if (bad.length > 0) emit("reject", bad);
}

/** Clearing the input lets the same file be chosen again. */
function onChange(event: globalThis.Event): void {
  const input = event.target as globalThis.HTMLInputElement;
  take(input.files);
  input.value = "";
}
</script>

<template>
  <label
    class="ui-dropzone"
    :class="{ 'ui-dropzone--over': over && !disabled }"
    :for="id"
    @dragover.prevent="over = true"
    @dragleave="over = false"
    @drop.prevent="take($event.dataTransfer?.files)"
  >
    <input
      :id="id"
      class="sr-only"
      type="file"
      :accept="accept"
      :multiple="multiple"
      :disabled="disabled"
      @change="onChange"
    >
    <span
      class="ui-dropzone__icon"
      aria-hidden="true"
    ><Upload
      :size="20"
      :stroke-width="1.75"
    /></span>
    <strong>{{ t("ui.drop_title") }}</strong>
    <span
      v-if="hint"
      class="ui-dropzone__hint"
    >{{ hint }}</span>
  </label>
</template>

<style scoped>
.ui-dropzone { position: relative; display: grid; justify-items: center; gap: var(--space-1); padding: var(--space-6) var(--space-4); border: 1.5px dashed var(--color-border-strong); border-radius: var(--radius-lg); background: var(--color-surface); text-align: center; cursor: pointer; }
.ui-dropzone:hover, .ui-dropzone--over { border-color: var(--color-action); background: var(--color-action-soft); }
.ui-dropzone:has(input:focus-visible) { outline: 3px solid var(--color-focus); outline-offset: 2px; }
.ui-dropzone:has(input:disabled) { cursor: not-allowed; opacity: 0.5; }
.ui-dropzone__icon { display: grid; width: 2.5rem; height: 2.5rem; margin-bottom: var(--space-1); place-items: center; border-radius: var(--radius-pill); color: var(--color-action); background: var(--color-action-soft); }
.ui-dropzone strong { font-size: 0.9375rem; font-weight: 600; }
.ui-dropzone__hint { color: var(--color-text-muted); font-size: var(--text-sm); }
</style>
