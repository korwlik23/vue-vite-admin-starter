<script setup lang="ts">
import { TrendingDown, TrendingUp } from "@lucide/vue";

/** One headline number. `tone` says whether the change is good, because "up" is not always good. */
withDefaults(defineProps<{ label: string; value: string; change?: string; trend?: "up" | "down"; tone?: "good" | "bad" | "neutral"; hint?: string }>(), { change: "", trend: "up", tone: "neutral", hint: "" });
</script>

<template>
  <div class="ui-stat">
    <span class="ui-stat__label">{{ label }}</span>
    <strong class="ui-stat__value">{{ value }}</strong>
    <span
      v-if="change || hint"
      class="ui-stat__foot"
    >
      <span
        v-if="change"
        :class="['ui-stat__change', `ui-stat__change--${tone}`]"
      ><component
        :is="trend === 'up' ? TrendingUp : TrendingDown"
        :size="16"
        aria-hidden="true"
      />{{ change }}</span>
      {{ hint }}
    </span>
  </div>
</template>

<style scoped>
.ui-stat { display: grid; align-content: start; gap: var(--space-1); padding: var(--space-4) var(--space-5); border: 1px solid var(--color-border); border-radius: var(--radius-lg); background: var(--color-surface); }
.ui-stat__label { color: var(--color-text-muted); font-size: var(--text-sm); }
.ui-stat__value { font-size: 1.75rem; font-weight: 600; letter-spacing: -0.02em; line-height: var(--line-tight); }
.ui-stat__foot { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); color: var(--color-text-subtle); font-size: 0.8125rem; }
.ui-stat__change { display: inline-flex; align-items: center; gap: var(--space-1); font-weight: 600; }
.ui-stat__change--good { color: var(--color-success); }
.ui-stat__change--bad { color: var(--color-danger); }
</style>
