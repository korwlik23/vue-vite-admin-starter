<script setup lang="ts">
import { ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import type { PublishingBlock } from "@/modules/publishing/api/content.client";
import { parseBlockData, publishingBlockTypes } from "@/modules/publishing/block-data";
import NewBlockForm from "@/modules/publishing/components/NewBlockForm.vue";
import UiButton from "@/shared/components/ui/UiButton.vue";
import UiSelect from "@/shared/components/ui/UiSelect.vue";
import UiTextarea from "@/shared/components/ui/UiTextarea.vue";

/** The ordered blocks of one translation. Each block's data is edited as JSON and checked as it is typed. */
const props = withDefaults(defineProps<{
  modelValue: readonly PublishingBlock[];
  disabled?: boolean;
  errors?: Record<string, string[]>;
}>(), { disabled: false, errors: () => ({}) });

const emit = defineEmits<{
  "update:modelValue": [value: PublishingBlock[]];
}>();

const { t } = useI18n();
const invalid = ref<Record<number, string>>({});

function replace(index: number, patch: Partial<PublishingBlock>): void {
  emit("update:modelValue", props.modelValue.map((block, blockIndex) => blockIndex === index ? { ...block, ...patch } : block));
}

function updateData(index: number, raw: string): void {
  const data = parseBlockData(raw);
  if (data === undefined) {
    invalid.value = { ...invalid.value, [index]: t("publishing.blocks.invalid_json") };
    return;
  }
  const rest = { ...invalid.value };
  delete rest[index];
  invalid.value = rest;
  replace(index, { data });
}

function removeBlock(index: number): void {
  invalid.value = {};
  emit("update:modelValue", props.modelValue.filter((_, blockIndex) => blockIndex !== index));
}

function errorFor(index: number): string | undefined {
  return invalid.value[index] ?? props.errors[`blocks.${index}.data`]?.[0];
}
</script>

<template>
  <fieldset
    class="block-editor"
    :disabled="disabled"
  >
    <legend>{{ t("publishing.blocks.title") }}</legend>
    <p class="field-hint">
      {{ t("publishing.blocks.hint") }}
    </p>
    <p
      v-if="errors.blocks?.[0]"
      class="field-error"
      role="alert"
    >
      {{ errors.blocks[0] }}
    </p>
    <ol class="block-editor__list">
      <li
        v-for="(block, index) in modelValue"
        :key="`block-${index}`"
        class="block-card"
      >
        <header class="block-card__header">
          <span class="block-card__index">{{ index + 1 }}</span>
          <UiSelect
            :id="`block-type-${index}`"
            :model-value="block.type"
            :aria-label="t('publishing.blocks.type_of', { number: index + 1 })"
            @update:model-value="replace(index, { type: $event as PublishingBlock['type'] })"
          >
            <option
              v-for="type in publishingBlockTypes"
              :key="type"
              :value="type"
            >
              {{ t(`publishing.blocks.type.${type}`) }}
            </option>
          </UiSelect>
          <UiButton
            variant="danger-quiet"
            size="sm"
            type="button"
            :aria-label="t('publishing.blocks.remove_of', { number: index + 1 })"
            @click="removeBlock(index)"
          >
            {{ t("common.actions.remove") }}
          </UiButton>
        </header>
        <label
          class="sr-only"
          :for="`block-data-${index}`"
        >{{ t("publishing.blocks.data_of", { number: index + 1 }) }}</label>
        <UiTextarea
          :id="`block-data-${index}`"
          class="block-card__data"
          :model-value="JSON.stringify(block.data, null, 2)"
          :rows="5"
          spellcheck="false"
          @update:model-value="updateData(index, $event)"
        />
        <p
          v-if="errorFor(index)"
          class="field-error"
          role="alert"
        >
          {{ errorFor(index) }}
        </p>
      </li>
    </ol>
    <NewBlockForm @add="emit('update:modelValue', [...modelValue, $event])" />
  </fieldset>
</template>

<style scoped>
.block-editor {
  display: grid;
  gap: var(--space-3);
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;
}

.block-editor legend {
  margin-bottom: var(--space-2);
  padding: 0;
  font-size: var(--text-md);
  font-weight: 700;
}

.block-editor__list {
  display: grid;
  gap: var(--space-3);
  margin: 0;
  padding: 0;
  list-style: none;
}

.block-card {
  display: grid;
  gap: var(--space-3);
  padding: var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface-subtle);
}

.block-card__header {
  display: grid;
  grid-template-columns: auto minmax(0, 14rem) 1fr;
  align-items: center;
  gap: var(--space-3);
}

.block-card__header > :last-child {
  justify-self: end;
}

.block-card__index {
  display: grid;
  width: 1.75rem;
  height: 1.75rem;
  place-items: center;
  border-radius: var(--radius-pill);
  color: var(--color-text-muted);
  background: var(--color-surface-strong);
  font-size: var(--text-xs);
  font-weight: 700;
}

.block-card__data {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
}
</style>
