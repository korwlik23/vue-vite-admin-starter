<script setup lang="ts">
import { computed, ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import type { AnalyticsDay } from "@/modules/analytics/api/report.client";
import { axisTop } from "@/modules/analytics/chart-scale";

/** One bar per day. Pointer or arrow keys read a day; the table below holds the same numbers. */
const props = defineProps<{ days: readonly AnalyticsDay[] }>();

const { t, formatDate, formatNumber } = useI18n();
const selected = ref(-1);
const top = computed(() => axisTop(Math.max(0, ...props.days.map((day) => day.views))));
const reading = computed(() => props.days[selected.value]);
/** Keeps the tooltip inside the chart at both ends. */
const tooltipPosition = computed(() => `${Math.min(88, Math.max(12, ((selected.value + 0.5) / props.days.length) * 100))}%`);

function dayText(date: string): string {
  return formatDate(date, { day: "numeric", month: "short", timeZone: "UTC" });
}

function move(event: globalThis.KeyboardEvent): void {
  const last = props.days.length - 1;
  const from = selected.value < 0 ? last + 1 : selected.value;
  const target = { ArrowLeft: Math.max(0, from - 1), ArrowRight: Math.min(last, from + 1), Home: 0, End: last }[event.key];
  if (target === undefined) return;
  event.preventDefault();
  selected.value = target;
}
</script>

<template>
  <div class="views-chart">
    <div
      class="views-chart__axis"
      aria-hidden="true"
    >
      <span>{{ formatNumber(top) }}</span>
      <span>{{ formatNumber(top / 2) }}</span>
      <span>0</span>
    </div>
    <div
      class="views-chart__plot"
      :class="{ 'views-chart__plot--dense': days.length > 31 }"
      role="group"
      tabindex="0"
      :aria-label="t('analytics.chart_label')"
      @keydown="move"
      @blur="selected = -1"
      @pointerleave="selected = -1"
    >
      <div
        v-for="(day, index) in days"
        :key="day.date"
        class="views-chart__day"
        :class="{ 'views-chart__day--selected': index === selected }"
        aria-hidden="true"
        @pointerenter="selected = index"
        @pointerdown="selected = index"
      >
        <span
          class="views-chart__bar"
          :style="{ blockSize: `${(day.views / top) * 100}%` }"
        />
      </div>
      <p
        class="views-chart__tooltip"
        :class="{ 'views-chart__tooltip--shown': reading }"
        :style="{ insetInlineStart: tooltipPosition }"
        role="status"
      >
        <template v-if="reading">
          <strong>{{ formatNumber(reading.views) }}</strong> {{ dayText(reading.date) }}
        </template>
      </p>
    </div>
    <div
      class="views-chart__range"
      aria-hidden="true"
    >
      <span>{{ dayText(days[0]?.date ?? "") }}</span>
      <span>{{ dayText(days.at(-1)?.date ?? "") }}</span>
    </div>
  </div>
</template>

<style scoped>
.views-chart { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: var(--space-2) var(--space-3); }
.views-chart__axis, .views-chart__range { display: flex; justify-content: space-between; color: var(--color-text-muted); font-size: var(--text-xs); font-variant-numeric: tabular-nums; }
.views-chart__axis { flex-direction: column; align-items: end; line-height: 1; }
.views-chart__range { grid-column: 2; }
.views-chart__plot {
  position: relative;
  display: flex;
  block-size: 14rem;
  border-block-end: 1px solid var(--color-border-strong);
  background:
    linear-gradient(var(--color-border), var(--color-border)) top / 100% 1px no-repeat,
    linear-gradient(var(--color-border), var(--color-border)) center / 100% 1px no-repeat;
}
.views-chart__plot:focus-visible { outline: none; box-shadow: var(--focus-ring); }
.views-chart__day { display: flex; flex: 1 1 0; min-inline-size: 0; align-items: end; justify-content: center; padding-inline: 1px; }
.views-chart__plot--dense .views-chart__day { padding-inline: 0.5px; }
.views-chart__bar { inline-size: 100%; max-inline-size: 1.5rem; border-radius: var(--radius-xs) var(--radius-xs) 0 0; background: var(--color-action); }
.views-chart__day--selected { background: var(--color-action-soft); }
.views-chart__day--selected .views-chart__bar { background: var(--color-action-hover); }
.views-chart__tooltip {
  position: absolute;
  inset-block-start: var(--space-2);
  margin: 0;
  padding: var(--space-1) var(--space-2);
  border-radius: var(--radius-sm);
  color: var(--color-text-muted);
  background: var(--color-surface);
  box-shadow: var(--shadow-overlay);
  font-size: var(--text-sm);
  pointer-events: none;
  transform: translateX(-50%);
  white-space: nowrap;
  opacity: 0;
}
.views-chart__tooltip--shown { opacity: 1; }
.views-chart__tooltip strong { color: var(--color-text); }
</style>
