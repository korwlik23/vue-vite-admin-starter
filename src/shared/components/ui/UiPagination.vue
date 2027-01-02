<script setup lang="ts">
import { ChevronLeft, ChevronRight } from "@lucide/vue";
import { computed } from "vue";

import { useI18n } from "@/i18n/i18n";
import { paginationRange } from "@/shared/components/ui/pagination-range";

/** Page buttons for a list with a known number of pages. Phones show "2 / 20" instead of every number. */
const props = defineProps<{ page: number; pageCount: number; label?: string }>();
const emit = defineEmits<{ "update:page": [page: number] }>();
const { t } = useI18n();
const entries = computed(() => paginationRange(props.page, props.pageCount));
</script>

<template>
  <nav
    v-if="pageCount > 1"
    class="ui-pagination"
    :aria-label="label || t('ui.pagination')"
  >
    <button
      type="button"
      :aria-label="t('ui.previous_page')"
      :disabled="page <= 1"
      @click="emit('update:page', page - 1)"
    >
      <ChevronLeft
        :size="18"
        aria-hidden="true"
      />
    </button>
    <template
      v-for="entry in entries"
      :key="entry"
    >
      <span
        v-if="typeof entry === 'string'"
        class="ui-pagination__gap"
        aria-hidden="true"
      >…</span>
      <button
        v-else
        type="button"
        class="ui-pagination__page"
        :aria-label="t('ui.page', { page: entry })"
        :aria-current="entry === page ? 'page' : undefined"
        @click="emit('update:page', entry)"
      >
        {{ entry }}
      </button>
    </template>
    <span class="ui-pagination__compact">{{ page }} / {{ pageCount }}</span>
    <button
      type="button"
      :aria-label="t('ui.next_page')"
      :disabled="page >= pageCount"
      @click="emit('update:page', page + 1)"
    >
      <ChevronRight
        :size="18"
        aria-hidden="true"
      />
    </button>
  </nav>
</template>

<style scoped>
.ui-pagination { display: flex; align-items: center; gap: var(--space-1); font-variant-numeric: tabular-nums; }
.ui-pagination button, .ui-pagination__gap { display: inline-grid; min-width: 2.75rem; height: 2.75rem; place-items: center; }
.ui-pagination button { padding: 0 var(--space-2); border: 1px solid transparent; border-radius: var(--radius-md); color: var(--color-text); background: transparent; font-size: 0.9375rem; font-weight: 500; cursor: pointer; }
.ui-pagination button:hover:not(:disabled) { background: var(--color-surface-strong); }
.ui-pagination button:disabled { cursor: not-allowed; opacity: 0.4; }
.ui-pagination button[aria-current] { border-color: var(--color-action); color: var(--color-action); background: var(--color-action-soft); font-weight: 600; }
.ui-pagination__gap { color: var(--color-text-subtle); }
.ui-pagination__compact { display: none; padding-inline: var(--space-3); }
@media (max-width: 40rem) {
  .ui-pagination { justify-content: center; }
  .ui-pagination .ui-pagination__page, .ui-pagination__gap { display: none; }
  .ui-pagination__compact { display: inline; }
}
</style>
