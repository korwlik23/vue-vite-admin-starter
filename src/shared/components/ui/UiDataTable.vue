<script setup lang="ts" generic="T extends object">
import { ArrowDown, ArrowUp, ArrowUpDown } from "@lucide/vue";
import { computed } from "vue";

import { useI18n } from "@/i18n/i18n";
import type { UiDataColumn } from "@/shared/components/ui/data-column";
import { sortRows, type UiSort } from "@/shared/components/ui/sort-rows";
import UiCheckbox from "@/shared/components/ui/UiCheckbox.vue";
import UiSkeleton from "@/shared/components/ui/UiSkeleton.vue";
import UiTableFrame from "@/shared/components/ui/UiTableFrame.vue";

/**
 * A table from columns and rows, with sorting, row selection, and loading and empty states.
 * It sorts the rows it was given; for a list the API pages, sort on the server instead.
 */
const props = withDefaults(defineProps<{
  caption: string;
  columns: readonly UiDataColumn[];
  rows: readonly T[];
  rowKey: (row: T) => string;
  rowLabel: (row: T) => string;
  sort?: UiSort | undefined;
  selected?: readonly string[] | undefined;
  loading?: boolean;
}>(), { sort: undefined, selected: undefined, loading: false });
const emit = defineEmits<{ "update:sort": [sort: UiSort]; "update:selected": [keys: string[]] }>();
const { t } = useI18n();

const ordered = computed(() => sortRows(props.rows, props.sort));
const allSelected = computed(() => props.rows.length > 0 && props.rows.every((row) => props.selected?.includes(props.rowKey(row))));
const someSelected = computed(() => !allSelected.value && props.rows.some((row) => props.selected?.includes(props.rowKey(row))));
const text = (row: T, key: string) => String((row as Record<string, unknown>)[key] ?? "–");
const direction = (key: string) => (props.sort?.key === key ? props.sort.direction : undefined);

function toggleSort(key: string): void {
  emit("update:sort", { key, direction: direction(key) === "asc" ? "desc" : "asc" });
}

function toggleRow(key: string, on: boolean): void {
  const rest = (props.selected ?? []).filter((item) => item !== key);
  emit("update:selected", on ? [...rest, key] : rest);
}
</script>

<template>
  <UiTableFrame
    stack
    class="ui-data-table"
    :aria-busy="loading"
  >
    <table>
      <caption class="sr-only">
        {{ caption }}
      </caption>
      <thead>
        <tr>
          <th
            v-if="selected"
            class="ui-data-table__check"
            scope="col"
          >
            <UiCheckbox
              :model-value="allSelected"
              :indeterminate="someSelected"
              :aria-label="t('ui.select_all')"
              :disabled="loading || rows.length === 0"
              @update:model-value="emit('update:selected', $event ? rows.map(rowKey) : [])"
            />
          </th>
          <th
            v-for="column in columns"
            :key="column.key"
            scope="col"
            :class="{ 'is-end': column.align === 'end' }"
            :aria-sort="direction(column.key) ? (direction(column.key) === 'asc' ? 'ascending' : 'descending') : undefined"
          >
            <button
              v-if="column.sortable"
              type="button"
              class="ui-data-table__sort"
              @click="toggleSort(column.key)"
            >
              {{ column.label }}
              <component
                :is="direction(column.key) === 'asc' ? ArrowUp : direction(column.key) === 'desc' ? ArrowDown : ArrowUpDown"
                :size="14"
                aria-hidden="true"
              />
            </button>
            <template v-else>
              {{ column.label }}
            </template>
          </th>
          <th
            v-if="$slots.actions"
            scope="col"
          >
            <span class="sr-only">{{ t("ui.actions") }}</span>
          </th>
        </tr>
      </thead>
      <tbody v-if="loading">
        <tr
          v-for="index in 3"
          :key="index"
        >
          <td
            v-for="column in columns.length + (selected ? 1 : 0) + ($slots.actions ? 1 : 0)"
            :key="column"
          >
            <UiSkeleton />
          </td>
        </tr>
      </tbody>
      <tbody v-else-if="rows.length === 0">
        <tr>
          <td
            class="ui-data-table__empty"
            data-stack="empty"
            :colspan="columns.length + 2"
          >
            <slot name="empty">
              {{ t("ui.no_rows") }}
            </slot>
          </td>
        </tr>
      </tbody>
      <tbody v-else>
        <tr
          v-for="row in ordered"
          :key="rowKey(row)"
          :class="{ 'is-selected': selected?.includes(rowKey(row)) }"
        >
          <td
            v-if="selected"
            class="ui-data-table__check"
            data-stack="check"
          >
            <UiCheckbox
              :model-value="selected.includes(rowKey(row))"
              :aria-label="t('ui.select_row', { name: rowLabel(row) })"
              @update:model-value="toggleRow(rowKey(row), $event)"
            />
          </td>
          <component
            :is="index === 0 ? 'th' : 'td'"
            v-for="(column, index) in columns"
            :key="column.key"
            :scope="index === 0 ? 'row' : undefined"
            :class="{ 'is-end': column.align === 'end' }"
          >
            <slot
              :name="`cell-${column.key}`"
              :row="row"
            >
              {{ text(row, column.key) }}
            </slot>
          </component>
          <td
            v-if="$slots.actions"
            data-stack="actions"
          >
            <slot
              name="actions"
              :row="row"
            />
          </td>
        </tr>
      </tbody>
    </table>
  </UiTableFrame>
</template>

<style scoped>
.ui-data-table__check { width: 3rem; }
.ui-data-table .ui-data-table__check { padding-block: 0; }
.ui-data-table__sort { display: inline-flex; min-height: 2.75rem; align-items: center; gap: var(--space-1); margin-block: calc(var(--space-3) * -1); padding: 0; border: 0; color: inherit; background: transparent; font-weight: inherit; cursor: pointer; }
.ui-data-table__sort:hover, [aria-sort] .ui-data-table__sort { color: var(--color-text); }
.ui-data-table__sort svg { color: var(--color-text-subtle); }
.ui-data-table tbody th { font-weight: 600; }
/* On the row, not its cells: phones lay the cells out with gaps between them. */
.ui-data-table tr.is-selected, .ui-data-table tr.is-selected > * { background: var(--color-action-soft); }
@media (max-width: 63.99rem) { .ui-data-table tr.is-selected > * { background: transparent; } }
.ui-data-table .ui-data-table__empty { padding: var(--space-8) var(--space-4); color: var(--color-text-muted); text-align: center; }
.ui-data-table td:has(.ui-skeleton) { flex: 1 0 40%; }
@media (min-width: 64rem) { .ui-data-table .is-end { text-align: end; } }
</style>
