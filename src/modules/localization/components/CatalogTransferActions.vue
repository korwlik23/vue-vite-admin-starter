<script setup lang="ts">
import { useI18n } from "@/i18n/i18n";
import { UiButton, UiFileInput } from "@/shared/components/ui";

const props = defineProps<{
  transferring: "export" | "import" | "";
  disabled: boolean;
}>();
const emit = defineEmits<{ export: []; import: [file: globalThis.File] }>();

const { t } = useI18n();

function selectFile(event: globalThis.Event): void {
  const input = event.target as globalThis.HTMLInputElement;
  const file = input.files?.[0];
  input.value = "";
  if (file) emit("import", file);
}
</script>

<template>
  <div class="transfer-actions">
    <UiButton
      type="button"
      variant="ghost"
      :loading="props.transferring === 'export'"
      :loading-label="t('catalog.transfer.exporting')"
      :disabled="props.disabled || Boolean(props.transferring)"
      @click="emit('export')"
    >
      {{ t("catalog.transfer.export") }}
    </UiButton>
    <label class="file-action">
      <span>{{ props.transferring === "import" ? t("catalog.transfer.importing") : t("catalog.transfer.import") }}</span>
      <UiFileInput
        accept="application/json,.json"
        :disabled="props.disabled || Boolean(props.transferring)"
        @change="selectFile"
      />
    </label>
  </div>
</template>

<style scoped>
.transfer-actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3); }
.file-action { display: inline-grid; gap: var(--space-1); color: var(--color-text-muted); font-size: var(--text-sm); }
</style>
