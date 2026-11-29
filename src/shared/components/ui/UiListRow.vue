<script setup lang="ts">
import { ChevronRight } from "@lucide/vue";
import { computed } from "vue";
import { RouterLink } from "vue-router";

/**
 * One row of an iOS grouped list. With `to` it navigates, with `button` it emits `select`,
 * otherwise it is a static row whose trailing slot can hold a control such as UiSwitch.
 */
const props = withDefaults(defineProps<{
  title: string;
  subtitle?: string;
  value?: string;
  to?: string;
  button?: boolean;
  destructive?: boolean;
  chevron?: boolean | undefined;
  disabled?: boolean;
  label?: string;
}>(), {
  subtitle: "",
  value: "",
  to: "",
  button: false,
  destructive: false,
  chevron: undefined,
  disabled: false,
  label: "",
});

defineEmits<{ select: [] }>();

const showChevron = computed(() => props.chevron ?? Boolean(props.to || props.button));
</script>

<template>
  <li class="ui-list-row">
    <RouterLink
      v-if="to"
      :to="to"
      class="ui-list-row__body ui-list-row__body--action"
      :aria-label="label || undefined"
    >
      <slot name="leading" />
      <span class="ui-list-row__text">
        <span class="ui-list-row__title">{{ title }}</span>
        <span
          v-if="subtitle"
          class="ui-list-row__subtitle"
        >{{ subtitle }}</span>
      </span>
      <span
        v-if="value"
        class="ui-list-row__value"
      >{{ value }}</span>
      <slot name="trailing" />
      <ChevronRight
        v-if="showChevron"
        class="ui-list-row__chevron"
        :size="18"
        aria-hidden="true"
      />
    </RouterLink>
    <button
      v-else-if="button"
      type="button"
      class="ui-list-row__body ui-list-row__body--action"
      :class="{ 'ui-list-row__body--destructive': destructive }"
      :disabled="disabled"
      :aria-label="label || undefined"
      @click="$emit('select')"
    >
      <slot name="leading" />
      <span class="ui-list-row__text">
        <span class="ui-list-row__title">{{ title }}</span>
        <span
          v-if="subtitle"
          class="ui-list-row__subtitle"
        >{{ subtitle }}</span>
      </span>
      <span
        v-if="value"
        class="ui-list-row__value"
      >{{ value }}</span>
      <slot name="trailing" />
      <ChevronRight
        v-if="showChevron"
        class="ui-list-row__chevron"
        :size="18"
        aria-hidden="true"
      />
    </button>
    <div
      v-else
      class="ui-list-row__body"
    >
      <slot name="leading" />
      <span class="ui-list-row__text">
        <span class="ui-list-row__title">{{ title }}</span>
        <span
          v-if="subtitle"
          class="ui-list-row__subtitle"
        >{{ subtitle }}</span>
      </span>
      <span
        v-if="value"
        class="ui-list-row__value"
      >{{ value }}</span>
      <slot name="trailing" />
    </div>
  </li>
</template>

<style scoped>
.ui-list-row { position: relative; }

/* Hairline separators start where the text starts, as in iOS. */
.ui-list-row + .ui-list-row::before {
  position: absolute;
  top: 0;
  inset-inline: var(--list-separator-inset, var(--space-4)) 0;
  height: 1px;
  background: var(--color-separator);
  content: "";
  transform: scaleY(0.5);
}
.ui-list-row:has(.ui-list-row__icon) + .ui-list-row::before { --list-separator-inset: 3.6rem; }

.ui-list-row__body {
  display: flex;
  width: 100%;
  min-height: 2.75rem;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-2) var(--space-4);
  border: 0;
  color: var(--color-text);
  background: transparent;
  font: inherit;
  font-size: 1.0625rem;
  text-align: start;
  text-decoration: none;
}
.ui-list-row__body--action { cursor: pointer; }
.ui-list-row__body--action:active { background: var(--color-surface-strong); }
.ui-list-row__body--action:focus-visible { outline: 2px solid var(--color-focus); outline-offset: -2px; }
.ui-list-row__body--destructive .ui-list-row__title { color: var(--color-danger); }
.ui-list-row__body:disabled { cursor: default; opacity: 0.45; }

.ui-list-row__text { display: grid; min-width: 0; flex: 1; gap: 1px; }
.ui-list-row__title { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ui-list-row__subtitle { overflow: hidden; color: var(--color-text-subtle); font-size: 0.9375rem; text-overflow: ellipsis; white-space: nowrap; }
.ui-list-row__value { flex: none; color: var(--color-text-subtle); }
.ui-list-row__chevron { flex: none; color: var(--color-border-strong); }

/* A coloured rounded-square icon, like the ones in iOS Settings. Give it via the leading slot. */
.ui-list-row :slotted(.ui-list-row__icon) {
  display: inline-grid;
  width: 1.85rem;
  height: 1.85rem;
  flex: none;
  place-items: center;
  border-radius: var(--radius-sm);
  color: var(--color-text-inverse);
  background: var(--list-icon-color, var(--color-action));
}
</style>
