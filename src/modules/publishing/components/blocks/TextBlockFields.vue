<script setup lang="ts">
import { ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import type { PublishingBlock } from "@/modules/publishing/api/content.client";
import { textFields, withField, type TextFieldSpec } from "@/modules/publishing/block-fields";
import UiField from "@/shared/components/ui/UiField.vue";
import UiInput from "@/shared/components/ui/UiInput.vue";
import UiTextarea from "@/shared/components/ui/UiTextarea.vue";

/** The fields of a block that is made of a few texts. */
const props = defineProps<{
  block: PublishingBlock;
  idPrefix: string;
  errorFor: (field: string) => string | undefined;
}>();
const emit = defineEmits<{ change: [data: Record<string, unknown>] }>();

const { t } = useI18n();
const fields = textFields[props.block.type] ?? [];
// Typed as it is, so that an empty line does not disappear under the cursor.
const lists = ref<Record<string, string>>(Object.fromEntries(
  fields.filter((field) => field.input === "list").map((field) => [field.key, ((props.block.data[field.key] ?? []) as string[]).join("\n")]),
));

function textOf(field: TextFieldSpec): string {
  return field.input === "list" ? lists.value[field.key] ?? "" : (props.block.data[field.key] as string | undefined) ?? "";
}

function update(field: TextFieldSpec, text: string): void {
  if (field.input === "list") lists.value[field.key] = text;
  const value = field.input === "list" ? text.split("\n").map((line) => line.trim()).filter((line) => line !== "") : text;
  emit("change", withField(props.block.data, field.key, value, field.required));
}
</script>

<template>
  <UiField
    v-for="field in fields"
    :id="`${idPrefix}-${field.key}`"
    :key="field.key"
    :label="t(`publishing.blocks.field.${field.key}`)"
    :hint="field.input === 'list' ? t('publishing.blocks.one_per_line') : ''"
    :error="errorFor(field.key)"
    :required="field.required"
  >
    <UiInput
      v-if="field.input === 'line'"
      :id="`${idPrefix}-${field.key}`"
      :model-value="textOf(field)"
      :invalid="errorFor(field.key) !== undefined"
      @update:model-value="update(field, $event)"
    />
    <UiTextarea
      v-else
      :id="`${idPrefix}-${field.key}`"
      :model-value="textOf(field)"
      :invalid="errorFor(field.key) !== undefined"
      :rows="4"
      @update:model-value="update(field, $event)"
    />
  </UiField>
</template>
