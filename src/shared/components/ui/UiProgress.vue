<script setup lang="ts">
import { computed } from "vue";

/** How far along something is, from 0 to 100. Leave `value` out while the end is unknown. */
const props = withDefaults(defineProps<{ label: string; value?: number | undefined; tone?: "action" | "success" | "danger" }>(), { value: undefined, tone: "action" });
const percent = computed(() => (props.value === undefined ? undefined : Math.round(Math.min(100, Math.max(0, props.value)))));
</script>

<template>
  <div class="ui-progress">
    <div class="ui-progress__head">
      <span>{{ label }}</span><span v-if="percent !== undefined">{{ percent }}%</span>
    </div>
    <div
      class="ui-progress__track"
      role="progressbar"
      :aria-label="label"
      aria-valuemin="0"
      aria-valuemax="100"
      :aria-valuenow="percent"
    >
      <span
        :class="['ui-progress__bar', `ui-progress__bar--${tone}`, { 'is-unknown': percent === undefined }]"
        :style="percent === undefined ? undefined : { width: `${percent}%` }"
      />
    </div>
  </div>
</template>

<style scoped>
.ui-progress { display: grid; gap: var(--space-2); }
.ui-progress__head { display: flex; justify-content: space-between; gap: var(--space-4); font-size: var(--text-sm); font-variant-numeric: tabular-nums; }
.ui-progress__track { height: 0.5rem; overflow: hidden; border-radius: var(--radius-pill); background: var(--color-surface-strong); }
.ui-progress__bar { display: block; height: 100%; border-radius: var(--radius-pill); background: var(--color-action); transition: width var(--motion-standard) var(--ease-standard); }
.ui-progress__bar--success { background: var(--color-success); }
.ui-progress__bar--danger { background: var(--color-danger); }
.ui-progress__bar.is-unknown { width: 35%; animation: ui-progress-slide 1.4s var(--ease-standard) infinite; }
@keyframes ui-progress-slide { from { transform: translateX(-100%); } to { transform: translateX(290%); } }
@media (prefers-reduced-motion: reduce) { .ui-progress__bar.is-unknown { width: 100%; opacity: 0.5; } }
</style>
