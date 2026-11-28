<script setup lang="ts">
import { Upload } from "@lucide/vue";
import { ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import type { Asset } from "@/modules/media/api/assets.client";
import { safeError } from "@/shared/api/errors";
import UiButton from "@/shared/components/ui/UiButton.vue";

export interface MediaUploadFile {
  readonly name: string;
  readonly size: number;
  readonly type: string;
  arrayBuffer(): Promise<ArrayBuffer>;
}

interface FileInputLike {
  click(): void;
  value: string;
  files: readonly MediaUploadFile[] | null;
}

/** Choose one image or PDF. The server checks type, size and checksum before the file is kept. */
const props = withDefaults(defineProps<{
  upload: (file: MediaUploadFile) => Promise<Asset>;
  disabled?: boolean;
}>(), { disabled: false });

const emit = defineEmits<{
  uploaded: [value: Asset];
}>();

const { t } = useI18n();
const input = ref<FileInputLike>();
const pending = ref(false);
const errorMessage = ref("");

function chooseFile(): void {
  input.value?.click();
}

async function handleFile(event: { target: unknown }): Promise<void> {
  const target = event.target as FileInputLike | null;
  if (!target) return;
  const file = target.files?.[0];
  target.value = "";
  if (!file || pending.value) return;
  pending.value = true;
  errorMessage.value = "";
  try {
    emit("uploaded", await props.upload(file));
  } catch (error) {
    errorMessage.value = safeError(error).message;
  } finally {
    pending.value = false;
  }
}
</script>

<template>
  <section
    class="uploader"
    aria-labelledby="media-upload-title"
  >
    <span
      class="uploader__icon"
      aria-hidden="true"
    ><Upload
      :size="20"
      :stroke-width="1.75"
    /></span>
    <div class="uploader__copy">
      <h2 id="media-upload-title">
        {{ t("media.upload.title") }}
      </h2>
      <p class="field-hint">
        {{ t("media.upload.hint") }}
      </p>
    </div>
    <input
      ref="input"
      class="sr-only"
      type="file"
      accept="image/png,image/jpeg,image/webp,image/gif,application/pdf"
      :disabled="disabled || pending"
      @change="handleFile"
    >
    <UiButton
      variant="secondary"
      type="button"
      :loading="pending"
      :loading-label="t('media.upload.pending')"
      :disabled="disabled || pending"
      @click="chooseFile"
    >
      {{ t("media.upload.choose") }}
    </UiButton>
    <p
      v-if="errorMessage"
      class="field-error uploader__error"
      role="alert"
    >
      {{ errorMessage }}
    </p>
  </section>
</template>

<style scoped>
.uploader {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: var(--space-4);
  padding: var(--space-5);
  border: 1px dashed var(--color-border-strong);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
}

.uploader__icon {
  display: grid;
  width: 2.75rem;
  height: 2.75rem;
  place-items: center;
  border-radius: var(--radius-pill);
  color: var(--color-action);
  background: var(--color-action-soft);
}

.uploader__copy {
  display: grid;
  gap: var(--space-1);
}

.uploader h2 {
  margin: 0;
  font-size: var(--text-md);
}

.uploader__error {
  grid-column: 1 / -1;
}

@media (max-width: 40rem) {
  .uploader {
    grid-template-columns: auto minmax(0, 1fr);
  }

  .uploader > :global(button) {
    grid-column: 1 / -1;
  }
}
</style>
