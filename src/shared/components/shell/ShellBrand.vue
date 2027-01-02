<script setup lang="ts">
import { useI18n } from "@/i18n/i18n";

/** Product mark at the top of the sidebar. */
const { t } = useI18n();
</script>

<template>
  <div class="shell-brand">
    <span
      class="shell-brand__mark"
      aria-hidden="true"
    ><span /></span>
    <span class="shell-brand__text">
      <strong>{{ t("common.brand.name") }}</strong>
      <span>{{ t("common.brand.product") }}</span>
    </span>
  </div>
</template>

<style scoped>
.shell-brand {
  display: flex;
  min-height: var(--header-height);
  align-items: center;
  gap: var(--space-3);
  padding-inline: var(--space-5);
}

.shell-brand__mark {
  display: grid;
  width: 1.75rem;
  height: 1.75rem;
  flex: none;
  place-items: center;
  border-radius: var(--radius-sm);
  background: var(--sidebar-accent);
}

.shell-brand__mark span {
  width: 0.55rem;
  height: 0.55rem;
  border-radius: var(--radius-pill);
  background: var(--color-sidebar);
}

.shell-brand__text {
  display: grid;
  line-height: 1.2;
}

.shell-brand__text strong {
  color: var(--sidebar-text-strong);
  font-size: 0.9375rem;
  font-weight: 600;
}

.shell-brand__text span {
  color: var(--sidebar-text-subtle);
  font-size: var(--text-xs);
}
</style>
