<script setup lang="ts">
import { parseDate, type DateValue } from "@internationalized/date";
import { ChevronLeft, ChevronRight } from "@lucide/vue";
import { CalendarCell, CalendarCellTrigger, CalendarGrid, CalendarGridBody, CalendarGridHead, CalendarGridRow, CalendarHeadCell, CalendarHeader, CalendarHeading, CalendarNext, CalendarPrev, CalendarRoot } from "reka-ui";
import { computed } from "vue";

import { useI18n } from "@/i18n/i18n";

/** One month of days. Values are "YYYY-MM-DD"; Thai shows Buddhist years but the value stays Gregorian. */
const props = withDefaults(defineProps<{ modelValue: string; min?: string; max?: string }>(), { min: "", max: "" });
const emit = defineEmits<{ "update:modelValue": [value: string] }>();
const { t, locale, formatDate } = useI18n();
// Our own formatter, so the heading uses the same year as the rest of the admin. Noon keeps the day the same in every time zone.
const format = (day: DateValue, options: Intl.DateTimeFormatOptions) => formatDate(`${day.toString().slice(0, 10)}T12:00:00`, options);

function toDate(value: string): DateValue | undefined {
  try {
    return value === "" ? undefined : parseDate(value);
  } catch {
    return undefined;
  }
}

const selected = computed(() => toDate(props.modelValue));
const limits = computed(() => {
  const min = toDate(props.min);
  const max = toDate(props.max);
  return { ...(min ? { minValue: min } : {}), ...(max ? { maxValue: max } : {}), ...(selected.value ? { defaultPlaceholder: selected.value, modelValue: selected.value } : {}) };
});
</script>

<template>
  <CalendarRoot
    v-slot="{ grid }"
    class="ui-calendar"
    v-bind="limits"
    :locale="locale === 'th' ? 'th-TH-u-nu-latn' : 'en-GB'"
    fixed-weeks
    prevent-deselect
    @update:model-value="(value) => { if (value) emit('update:modelValue', value.toString().slice(0, 10)); }"
  >
    <CalendarHeader class="ui-calendar__header">
      <CalendarPrev
        class="ui-calendar__nav"
        :aria-label="t('ui.previous_month')"
      >
        <ChevronLeft
          :size="18"
          aria-hidden="true"
        />
      </CalendarPrev>
      <CalendarHeading class="ui-calendar__heading">
        {{ grid[0] ? format(grid[0].value, { month: "long", year: "numeric" }) : "" }}
      </CalendarHeading>
      <CalendarNext
        class="ui-calendar__nav"
        :aria-label="t('ui.next_month')"
      >
        <ChevronRight
          :size="18"
          aria-hidden="true"
        />
      </CalendarNext>
    </CalendarHeader>
    <CalendarGrid
      v-for="month in grid"
      :key="month.value.toString()"
      class="ui-calendar__grid"
    >
      <CalendarGridHead>
        <CalendarGridRow>
          <CalendarHeadCell
            v-for="day in month.rows[0] ?? []"
            :key="day.toString()"
            class="ui-calendar__weekday"
          >
            {{ format(day, { weekday: "short" }) }}
          </CalendarHeadCell>
        </CalendarGridRow>
      </CalendarGridHead>
      <CalendarGridBody>
        <CalendarGridRow
          v-for="(week, index) in month.rows"
          :key="index"
        >
          <CalendarCell
            v-for="day in week"
            :key="day.toString()"
            :date="day"
            class="ui-calendar__cell"
          >
            <CalendarCellTrigger
              :day="day"
              :month="month.value"
              class="ui-calendar__day"
            />
          </CalendarCell>
        </CalendarGridRow>
      </CalendarGridBody>
    </CalendarGrid>
  </CalendarRoot>
</template>

<style>
.ui-calendar__header { display: flex; align-items: center; justify-content: space-between; margin-bottom: var(--space-2); }
.ui-calendar__heading { font-weight: 600; }
.ui-calendar__nav { display: grid; width: 2.5rem; height: 2.5rem; place-items: center; border: 0; border-radius: var(--radius-md); color: var(--color-text-muted); background: transparent; cursor: pointer; }
.ui-calendar__nav:hover { color: var(--color-text); background: var(--color-surface-strong); }
.ui-calendar__grid { width: 100%; border-collapse: collapse; table-layout: fixed; }
.ui-calendar__weekday { padding-block: var(--space-2); color: var(--color-text-subtle); font-size: 0.8125rem; font-weight: 500; text-align: center; }
.ui-calendar__cell { padding: 1px; text-align: center; }
.ui-calendar__day { display: grid; width: 100%; height: 2.5rem; place-items: center; border-radius: var(--radius-md); font-size: 0.9375rem; font-variant-numeric: tabular-nums; cursor: pointer; }
.ui-calendar__day:hover { background: var(--color-surface-strong); }
.ui-calendar__day:focus-visible { outline-offset: -2px; }
.ui-calendar__day[data-today] { color: var(--color-action); font-weight: 600; }
.ui-calendar__day[data-outside-view] { color: var(--color-text-subtle); opacity: 0.6; }
.ui-calendar__day[data-disabled] { cursor: not-allowed; opacity: 0.35; }
.ui-calendar__day[data-selected] { color: var(--color-text-inverse); background: var(--color-action); font-weight: 600; opacity: 1; }
</style>
