<script setup lang="ts">
import { ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import type { PublishingBlock } from "@/modules/publishing/api/content.client";
import { publishingBlockTypes } from "@/modules/publishing/block-data";
import { emptyBlock } from "@/modules/publishing/block-fields";
import BlockCard from "@/modules/publishing/components/blocks/BlockCard.vue";
import UiButton from "@/shared/components/ui/UiButton.vue";
import UiSelect from "@/shared/components/ui/UiSelect.vue";

/** The ordered blocks of one translation. */
const props = withDefaults(defineProps<{
  modelValue: readonly PublishingBlock[];
  disabled?: boolean;
  errors?: Record<string, string[]>;
}>(), { disabled: false, errors: () => ({}) });

const emit = defineEmits<{ "update:modelValue": [value: PublishingBlock[]] }>();

const { t } = useI18n();
const newType = ref<PublishingBlock["type"]>("text");
// Blocks have no ID of their own; these keep a half-typed text with its block when blocks move.
let lastKey = 0;
const keys = ref(props.modelValue.map(() => ++lastKey));

function change(index: number, data: Record<string, unknown>): void {
  emit("update:modelValue", props.modelValue.map((block, blockIndex) => blockIndex === index ? { ...block, data } : block));
}

function add(): void {
  keys.value = [...keys.value, ++lastKey];
  emit("update:modelValue", [...props.modelValue, emptyBlock(newType.value)]);
}

function remove(index: number): void {
  keys.value = keys.value.filter((_, keyIndex) => keyIndex !== index);
  emit("update:modelValue", props.modelValue.filter((_, blockIndex) => blockIndex !== index));
}

function move(index: number, step: -1 | 1): void {
  keys.value = swapped(keys.value, index, index + step);
  emit("update:modelValue", swapped(props.modelValue, index, index + step));
}

function swapped<T>(items: readonly T[], first: number, second: number): T[] {
  const next = [...items];
  const moved = next.splice(first, 1);
  next.splice(second, 0, ...moved);
  return next;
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
      <BlockCard
        v-for="(block, index) in modelValue"
        :key="keys[index] ?? `new-${index}`"
        :block="block"
        :index="index"
        :last="index === modelValue.length - 1"
        :errors="errors"
        @change="change(index, $event)"
        @move="move(index, $event)"
        @remove="remove(index)"
      />
    </ol>
    <div class="block-editor__new">
      <label for="new-block-type">{{ t("publishing.blocks.new_type") }}</label>
      <UiSelect
        id="new-block-type"
        v-model="newType"
      >
        <option
          v-for="option in publishingBlockTypes"
          :key="option"
          :value="option"
        >
          {{ t(`publishing.blocks.type.${option}`) }}
        </option>
      </UiSelect>
      <UiButton
        variant="secondary"
        data-testid="add-block"
        @click="add"
      >
        {{ t("publishing.blocks.add") }}
      </UiButton>
    </div>
  </fieldset>
</template>

<style scoped>
.block-editor { display: grid; gap: var(--space-3); min-width: 0; margin: 0; padding: 0; border: 0; }
.block-editor legend { margin-bottom: var(--space-2); padding: 0; font-size: var(--text-md); font-weight: 600; }
.block-editor__list { display: grid; gap: var(--space-3); min-width: 0; margin: 0; padding: 0; list-style: none; }
.block-editor__new {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3);
  border: 1px dashed var(--color-border-strong);
  border-radius: var(--radius-md);
}
.block-editor__new label { font-size: var(--text-sm); font-weight: 600; }
.block-editor__new :deep(select) { width: auto; min-width: 12rem; }
</style>
