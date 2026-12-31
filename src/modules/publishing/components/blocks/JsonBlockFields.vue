<script setup lang="ts">
import { ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import type { PublishingBlock } from "@/modules/publishing/api/content.client";
import { parseBlockData } from "@/modules/publishing/block-data";
import UiField from "@/shared/components/ui/UiField.vue";
import UiTextarea from "@/shared/components/ui/UiTextarea.vue";

/** The raw data of a block, for shapes that have no form. Only valid JSON is handed over. */
const props = defineProps<{ block: PublishingBlock; idPrefix: string; error?: string | undefined }>();
const emit = defineEmits<{ change: [data: Record<string, unknown>] }>();

const { t } = useI18n();
const raw = ref(JSON.stringify(props.block.data, null, 2));
const invalid = ref("");

function update(value: string): void {
  raw.value = value;
  const data = parseBlockData(value);
  invalid.value = data === undefined ? t("publishing.blocks.invalid_json") : "";
  if (data !== undefined) emit("change", data);
}
</script>

<template>
  <UiField
    :id="`${idPrefix}-json`"
    :label="t('publishing.blocks.field.json')"
    :hint="t('publishing.blocks.json_hint')"
    :error="invalid || error"
  >
    <UiTextarea
      :id="`${idPrefix}-json`"
      class="json-fields"
      :model-value="raw"
      :rows="6"
      spellcheck="false"
      @update:model-value="update"
    />
  </UiField>
</template>

<style scoped>
.json-fields { font-family: var(--font-mono); font-size: var(--text-xs); }
</style>
