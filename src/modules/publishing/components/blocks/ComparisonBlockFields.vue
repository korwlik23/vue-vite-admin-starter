<script setup lang="ts">
import { computed } from "vue";

import { useI18n } from "@/i18n/i18n";
import type { PublishingBlock } from "@/modules/publishing/api/content.client";
import { comparisonOf, type ComparisonData } from "@/modules/publishing/block-fields";
import UiButton from "@/shared/components/ui/UiButton.vue";
import UiField from "@/shared/components/ui/UiField.vue";
import UiInput from "@/shared/components/ui/UiInput.vue";

/** A small table: one column for each thing compared and one row for each point. */
const props = defineProps<{ block: PublishingBlock; idPrefix: string }>();
const emit = defineEmits<{ change: [data: Record<string, unknown>] }>();

const { t } = useI18n();
const table = computed<ComparisonData>(() => comparisonOf(props.block.data) ?? { title: "", columns: [], rows: [] });

function save(change: (next: ComparisonData) => void): void {
  const next: ComparisonData = {
    title: table.value.title,
    columns: [...table.value.columns],
    rows: table.value.rows.map((row) => ({ label: row.label, values: [...row.values] })),
  };
  change(next);
  const { title, ...rest } = next;
  emit("change", title === "" ? rest : { title, ...rest });
}

function addColumn(): void {
  save((next) => {
    next.columns.push("");
    next.rows.forEach((row) => row.values.push(""));
  });
}

function removeColumn(column: number): void {
  save((next) => {
    next.columns.splice(column, 1);
    next.rows.forEach((row) => row.values.splice(column, 1));
  });
}

function setCell(row: number, column: number, value: string): void {
  save((next) => next.rows[row]?.values.splice(column, 1, value));
}
</script>

<template>
  <UiField
    :id="`${idPrefix}-title`"
    :label="t('publishing.blocks.field.title')"
  >
    <UiInput
      :id="`${idPrefix}-title`"
      :model-value="table.title"
      @update:model-value="save((next) => { next.title = $event; })"
    />
  </UiField>
  <div class="comparison-fields">
    <table>
      <thead>
        <tr>
          <td />
          <th
            v-for="(column, columnIndex) in table.columns"
            :key="columnIndex"
            scope="col"
          >
            <UiInput
              :id="`${idPrefix}-column-${columnIndex}`"
              :model-value="column"
              :aria-label="t('publishing.blocks.column_name', { number: columnIndex + 1 })"
              :placeholder="t('publishing.blocks.column_name', { number: columnIndex + 1 })"
              @update:model-value="save((next) => { next.columns[columnIndex] = $event; })"
            />
            <UiButton
              v-if="table.columns.length > 1"
              variant="danger-quiet"
              size="sm"
              :aria-label="t('publishing.blocks.remove_column', { number: columnIndex + 1 })"
              @click="removeColumn(columnIndex)"
            >
              {{ t("common.actions.remove") }}
            </UiButton>
          </th>
          <td />
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="(row, rowIndex) in table.rows"
          :key="rowIndex"
        >
          <th scope="row">
            <UiInput
              :id="`${idPrefix}-row-${rowIndex}`"
              :model-value="row.label"
              :aria-label="t('publishing.blocks.row_name', { number: rowIndex + 1 })"
              :placeholder="t('publishing.blocks.row_name', { number: rowIndex + 1 })"
              @update:model-value="save((next) => { const target = next.rows[rowIndex]; if (target) target.label = $event; })"
            />
          </th>
          <td
            v-for="(value, columnIndex) in row.values"
            :key="columnIndex"
          >
            <UiInput
              :id="`${idPrefix}-cell-${rowIndex}-${columnIndex}`"
              :model-value="value"
              :aria-label="t('publishing.blocks.cell', { row: rowIndex + 1, column: columnIndex + 1 })"
              @update:model-value="setCell(rowIndex, columnIndex, $event)"
            />
          </td>
          <td>
            <UiButton
              v-if="table.rows.length > 1"
              variant="danger-quiet"
              size="sm"
              :aria-label="t('publishing.blocks.remove_row', { number: rowIndex + 1 })"
              @click="save((next) => { next.rows.splice(rowIndex, 1); })"
            >
              {{ t("common.actions.remove") }}
            </UiButton>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
  <div class="comparison-fields__actions">
    <UiButton
      variant="secondary"
      size="sm"
      data-testid="add-row"
      @click="save((next) => { next.rows.push({ label: '', values: next.columns.map(() => '') }); })"
    >
      {{ t("publishing.blocks.add_row") }}
    </UiButton>
    <UiButton
      variant="secondary"
      size="sm"
      data-testid="add-column"
      @click="addColumn"
    >
      {{ t("publishing.blocks.add_column") }}
    </UiButton>
  </div>
</template>

<style scoped>
.comparison-fields { overflow-x: auto; }
.comparison-fields table { width: 100%; border-collapse: separate; border-spacing: var(--space-2); }
.comparison-fields th { min-width: 9rem; font-weight: inherit; vertical-align: top; }
.comparison-fields td { min-width: 0; }
.comparison-fields__actions { display: flex; flex-wrap: wrap; gap: var(--space-2); }
</style>
