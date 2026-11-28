<script setup lang="ts">
import { ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import type { PublishingBlock } from "@/modules/publishing/api/content.client";
import { publishingBlockTypes, parseBlockData } from "@/modules/publishing/block-data";
import { validatePublishingBlocks } from "@/modules/publishing/schemas/content.schema";
import UiButton from "@/shared/components/ui/UiButton.vue";
import UiSelect from "@/shared/components/ui/UiSelect.vue";
import UiTextarea from "@/shared/components/ui/UiTextarea.vue";

/** Compose one block and hand it over only once it passes the same schema the save will use. */
const emit = defineEmits<{ add: [block: PublishingBlock] }>();

const { t } = useI18n();
const emptyData = '{\n  "text": ""\n}';
const type = ref<PublishingBlock["type"]>("text");
const data = ref(emptyData);
const error = ref("");

function add(): void {
  const parsed = parseBlockData(data.value);
  if (parsed === undefined) {
    error.value = t("publishing.blocks.invalid_json");
    return;
  }
  const block: PublishingBlock = { type: type.value, data: parsed };
  const problems = validatePublishingBlocks([block]);
  const first = Object.entries(problems).find(([key]) => key.startsWith("blocks.0"))?.[1]?.[0];
  if (first !== undefined) {
    error.value = first;
    return;
  }
  error.value = "";
  emit("add", block);
  data.value = emptyData;
}
</script>

<template>
  <div class="new-block">
    <div class="field-grid">
      <label
        class="field"
        for="new-block-type"
      >
        {{ t("publishing.blocks.new_type") }}
        <UiSelect
          id="new-block-type"
          v-model="type"
        >
          <option
            v-for="option in publishingBlockTypes"
            :key="option"
            :value="option"
          >
            {{ t(`publishing.blocks.type.${option}`) }}
          </option>
        </UiSelect>
      </label>
    </div>
    <label
      class="field"
      for="new-block-data"
    >
      {{ t("publishing.blocks.new_data") }}
      <UiTextarea
        id="new-block-data"
        v-model="data"
        class="new-block__data"
        :rows="4"
        spellcheck="false"
      />
    </label>
    <p
      v-if="error"
      class="field-error"
      role="alert"
    >
      {{ error }}
    </p>
    <div>
      <UiButton
        variant="secondary"
        size="sm"
        type="button"
        @click="add"
      >
        {{ t("publishing.blocks.add") }}
      </UiButton>
    </div>
  </div>
</template>

<style scoped>
.new-block {
  display: grid;
  gap: var(--space-3);
  padding: var(--space-3);
  border: 1px dashed var(--color-border-strong);
  border-radius: var(--radius-md);
}

.new-block__data {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
}
</style>
