<script setup lang="ts">
import { CircleAlert, CircleCheck, Info, TriangleAlert } from "@lucide/vue";
import { computed } from "vue";

const props = withDefaults(defineProps<{
  title?: string;
  variant?: "info" | "success" | "warning" | "danger";
}>(), { title: "", variant: "info" });

const icons = { info: Info, success: CircleCheck, warning: TriangleAlert, danger: CircleAlert } as const;
const role = computed(() => props.variant === "danger" ? "alert" : "status");
</script>

<template>
  <div
    :class="['ui-alert', `ui-alert--${props.variant}`]"
    :role="role"
  >
    <component
      :is="icons[props.variant]"
      class="ui-alert__icon"
      :size="20"
      :stroke-width="1.9"
      aria-hidden="true"
    />
    <strong v-if="props.title">{{ props.title }}</strong>
    <div class="ui-alert__body">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.ui-alert {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: var(--space-1) var(--space-3);
  padding: var(--space-3) var(--space-4);
  border: 1px solid color-mix(in srgb, currentColor 22%, transparent);
  border-radius: var(--radius-md);
  color: var(--color-info);
  background: var(--color-info-soft);
}
.ui-alert--success { color: var(--color-success); background: var(--color-success-soft); }
.ui-alert--warning { color: var(--color-warning); background: var(--color-warning-soft); }
.ui-alert--danger { color: var(--color-danger); background: var(--color-danger-soft); }
.ui-alert__icon { margin-top: 0.125rem; }
.ui-alert strong { font-weight: 600; }
.ui-alert__body { grid-column: 2; min-width: 0; color: var(--color-text); line-height: var(--line-normal); }
</style>
