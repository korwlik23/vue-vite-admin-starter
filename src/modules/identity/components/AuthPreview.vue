<script setup lang="ts">
import { Check, Clock, FileText } from "@lucide/vue";

/** A drawing of the content list for the signed-out screens. Decoration only, so it holds no text and is hidden from screen readers. */
const rows = [
  { width: "62%", icon: Check, tone: "live" },
  { width: "48%", icon: Clock, tone: "waiting" },
  { width: "70%", icon: Check, tone: "live" },
  { width: "40%", icon: Check, tone: "live" },
] as const;
</script>

<template>
  <div
    class="auth-preview"
    aria-hidden="true"
  >
    <div class="auth-preview__bar">
      <span /><span class="auth-preview__action" />
    </div>
    <div
      v-for="(row, index) in rows"
      :key="index"
      class="auth-preview__row"
    >
      <span class="auth-preview__icon"><FileText
        :size="16"
        :stroke-width="1.75"
      /></span>
      <span class="auth-preview__lines"><span :style="{ width: row.width }" /><span /></span>
      <span :class="['auth-preview__state', `auth-preview__state--${row.tone}`]"><component
        :is="row.icon"
        :size="14"
        :stroke-width="2.5"
      /></span>
    </div>
  </div>
</template>

<style scoped>
.auth-preview { overflow: hidden; width: min(100%, 30rem); border: 1px solid var(--sidebar-active); border-radius: var(--radius-xl); background: var(--sidebar-hover); }
.auth-preview__bar { display: flex; align-items: center; justify-content: space-between; padding: var(--space-4) var(--space-5); border-bottom: 1px solid var(--sidebar-active); }
.auth-preview__bar span { width: 7rem; height: 0.625rem; border-radius: var(--radius-pill); background: var(--sidebar-text); }
.auth-preview__bar .auth-preview__action { width: 4.5rem; height: 1.75rem; border-radius: var(--radius-sm); background: var(--color-action); }
.auth-preview__row { display: flex; align-items: center; gap: var(--space-4); padding: var(--space-4) var(--space-5); }
.auth-preview__row + .auth-preview__row { border-top: 1px solid var(--sidebar-active); }
.auth-preview__icon { display: grid; width: 2.25rem; height: 2.25rem; flex: none; place-items: center; border-radius: var(--radius-md); color: var(--sidebar-accent); background: var(--sidebar-active); }
.auth-preview__lines { display: grid; flex: 1; gap: var(--space-2); }
.auth-preview__lines span { height: 0.5rem; border-radius: var(--radius-pill); background: var(--sidebar-text-subtle); }
.auth-preview__lines span:last-child { width: 28%; background: var(--sidebar-active); }
.auth-preview__state { display: grid; width: 1.625rem; height: 1.625rem; flex: none; place-items: center; border-radius: var(--radius-pill); }
.auth-preview__state--live { color: var(--color-success); background: var(--color-success-soft); }
.auth-preview__state--waiting { color: var(--color-warning); background: var(--color-warning-soft); }
</style>
