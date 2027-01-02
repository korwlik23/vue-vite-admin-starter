<script setup lang="ts">
import { computed } from "vue";
import { RouterLink } from "vue-router";

import { useRouteAccess } from "@/shared/permissions/route-access";

/**
 * Tabs between the screens of one module. Each tab is a real link, so it can be opened in a new tab.
 * Tabs the person cannot open are left out; with one tab left there is nothing to switch, so none render.
 */
const props = defineProps<{
  label: string;
  items: readonly { to: string; label: string }[];
}>();

const access = useRouteAccess();
const visible = computed(() => props.items.filter((item) => access.canOpen(item.to)));
</script>

<template>
  <nav
    v-if="visible.length > 1"
    class="ui-subnav"
    :aria-label="label"
  >
    <RouterLink
      v-for="item in visible"
      :key="item.to"
      :to="item.to"
      class="ui-subnav__link"
      exact-active-class="ui-subnav__link--active"
    >
      {{ item.label }}
    </RouterLink>
  </nav>
</template>

<style scoped>
.ui-subnav {
  display: flex;
  gap: var(--space-1);
  overflow-x: auto;
  border-bottom: 1px solid var(--color-border);
}

.ui-subnav__link {
  display: inline-flex;
  min-height: 2.75rem;
  flex: none;
  align-items: center;
  padding: var(--space-2) var(--space-3);
  border-bottom: 2px solid transparent;
  color: var(--color-text-muted);
  font-size: var(--text-sm);
  font-weight: 600;
  text-decoration: none;
}

.ui-subnav__link:hover {
  color: var(--color-text);
}

.ui-subnav__link--active {
  border-bottom-color: var(--color-action);
  color: var(--color-action);
}

/* Phones and tablets: an iOS segmented control. */
@media (max-width: 63.99rem) {
  .ui-subnav {
    display: grid;
    grid-auto-columns: minmax(0, 1fr);
    grid-auto-flow: column;
    gap: 2px;
    padding: 2px;
    border-bottom: 0;
    border-radius: var(--radius-md);
    background: var(--color-surface-strong);
  }
  .ui-subnav__link {
    display: grid;
    min-height: 2.75rem;
    place-items: center;
    margin: 0;
    padding: 0 var(--space-2);
    border: 0;
    border-radius: var(--radius-sm);
    color: var(--color-text);
    font-size: 0.8125rem;
    font-weight: 500;
    text-align: center;
  }
  .ui-subnav__link--active {
    color: var(--color-text);
    background: var(--color-surface);
    box-shadow: var(--shadow-hairline);
    font-weight: 600;
  }
}
</style>
