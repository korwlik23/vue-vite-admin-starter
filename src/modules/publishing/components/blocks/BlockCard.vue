<script setup lang="ts">
import { computed, ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import type { PublishingBlock } from "@/modules/publishing/api/content.client";
import { fitsForm } from "@/modules/publishing/block-fields";
import ComparisonBlockFields from "@/modules/publishing/components/blocks/ComparisonBlockFields.vue";
import ImageBlockFields from "@/modules/publishing/components/blocks/ImageBlockFields.vue";
import JsonBlockFields from "@/modules/publishing/components/blocks/JsonBlockFields.vue";
import TextBlockFields from "@/modules/publishing/components/blocks/TextBlockFields.vue";
import UiButton from "@/shared/components/ui/UiButton.vue";

/** One block of a translation: its fields, and the actions that move or remove it. */
const props = defineProps<{
  block: PublishingBlock;
  index: number;
  last: boolean;
  errors: Record<string, string[]>;
}>();
const emit = defineEmits<{ change: [data: Record<string, unknown>]; move: [step: -1 | 1]; remove: [] }>();

const { t } = useI18n();
const asJSON = ref(!fitsForm(props.block));
const idPrefix = computed(() => `block-${props.index}`);
const number = computed(() => props.index + 1);
const dataError = computed(() => {
  const prefix = `blocks.${props.index}.data`;
  return props.errors[prefix]?.[0] ?? (asJSON.value ? Object.entries(props.errors).find(([key]) => key.startsWith(`${prefix}.`))?.[1][0] : undefined);
});

function errorFor(field: string): string | undefined {
  return props.errors[`blocks.${props.index}.data.${field}`]?.[0];
}
</script>

<template>
  <li class="block-card">
    <header class="block-card__header">
      <span class="block-card__index">{{ number }}</span>
      <strong>{{ t(`publishing.blocks.type.${block.type}`) }}</strong>
      <div class="block-card__actions">
        <UiButton
          v-if="!asJSON || fitsForm(block)"
          variant="ghost"
          size="sm"
          @click="asJSON = !asJSON"
        >
          {{ asJSON ? t("publishing.blocks.use_fields") : t("publishing.blocks.use_json") }}
        </UiButton>
        <UiButton
          variant="ghost"
          size="sm"
          data-testid="move-up"
          :disabled="index === 0"
          :aria-label="t('publishing.blocks.move_up_of', { number })"
          @click="emit('move', -1)"
        >
          ↑
        </UiButton>
        <UiButton
          variant="ghost"
          size="sm"
          data-testid="move-down"
          :disabled="last"
          :aria-label="t('publishing.blocks.move_down_of', { number })"
          @click="emit('move', 1)"
        >
          ↓
        </UiButton>
        <UiButton
          variant="danger-quiet"
          size="sm"
          data-testid="remove-block"
          :aria-label="t('publishing.blocks.remove_of', { number })"
          @click="emit('remove')"
        >
          {{ t("common.actions.remove") }}
        </UiButton>
      </div>
    </header>
    <JsonBlockFields
      v-if="asJSON"
      :block="block"
      :id-prefix="idPrefix"
      :error="dataError"
      @change="emit('change', $event)"
    />
    <template v-else>
      <ImageBlockFields
        v-if="block.type === 'image'"
        :block="block"
        :id-prefix="idPrefix"
        :error-for="errorFor"
        @change="emit('change', $event)"
      />
      <ComparisonBlockFields
        v-else-if="block.type === 'comparison'"
        :block="block"
        :id-prefix="idPrefix"
        @change="emit('change', $event)"
      />
      <TextBlockFields
        v-else
        :block="block"
        :id-prefix="idPrefix"
        :error-for="errorFor"
        @change="emit('change', $event)"
      />
      <p
        v-if="dataError"
        class="field-error"
        role="alert"
      >
        {{ dataError }}
      </p>
    </template>
  </li>
</template>

<style scoped>
.block-card {
  display: grid;
  gap: var(--space-4);
  min-width: 0;
  padding: var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface-subtle);
}
.block-card__header { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3); }
.block-card__actions { display: flex; flex-wrap: wrap; gap: var(--space-1); margin-inline-start: auto; }
.block-card__index {
  display: grid;
  width: 1.75rem;
  height: 1.75rem;
  place-items: center;
  border-radius: var(--radius-pill);
  color: var(--color-text-muted);
  background: var(--color-surface-strong);
  font-size: var(--text-xs);
  font-weight: 600;
}
</style>
