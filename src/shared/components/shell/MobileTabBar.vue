<script setup lang="ts">
import { computed } from "vue";
import { RouterLink, useRoute } from "vue-router";

import { compactGroupHref, pathBelongsTo, type CompactTab } from "@/app/navigation";
import { useI18n } from "@/i18n/i18n";
import { groupIcons } from "@/shared/components/shell/nav-icons";

/** The iOS-style tab bar at the bottom of phones and tablets. Hidden on desktop, where the sidebar is used. */
const props = defineProps<{ tabs: readonly CompactTab[] }>();

const { t } = useI18n();
const route = useRoute();

const activeGroup = computed(() => props.tabs.find((tab) =>
  route.path === compactGroupHref(tab.group)
  || route.path === tab.href
  || tab.items.some((item) => pathBelongsTo(route.path, item.href)))?.group);
</script>

<template>
  <nav
    class="tab-bar"
    :aria-label="t('navigation.tabs_label')"
  >
    <RouterLink
      v-for="tab in tabs"
      :key="tab.group"
      :to="tab.href"
      class="tab-bar__tab"
      :aria-current="activeGroup === tab.group ? 'page' : undefined"
    >
      <component
        :is="groupIcons[tab.group]"
        class="tab-bar__icon"
        :size="24"
        :stroke-width="activeGroup === tab.group ? 2.2 : 1.7"
        aria-hidden="true"
      />
      <span class="tab-bar__label">{{ t(`navigation.group.${tab.group}`) }}</span>
    </RouterLink>
  </nav>
</template>

<style scoped>
.tab-bar {
  position: fixed;
  inset-inline: 0;
  bottom: 0;
  z-index: 40;
  display: grid;
  grid-auto-columns: minmax(0, 1fr);
  grid-auto-flow: column;
  padding: 0.25rem max(var(--space-2), env(safe-area-inset-left)) env(safe-area-inset-bottom) max(var(--space-2), env(safe-area-inset-right));
  border-top: 0.5px solid var(--color-separator);
  background: var(--color-surface-overlay);
  backdrop-filter: saturate(180%) blur(20px);
  -webkit-backdrop-filter: saturate(180%) blur(20px);
}
.tab-bar__tab {
  display: grid;
  min-height: var(--compact-tabbar-height);
  justify-items: center;
  align-content: center;
  gap: 2px;
  color: var(--color-text-subtle);
  font-size: 0.625rem;
  font-weight: 500;
  text-decoration: none;
}
.tab-bar__tab[aria-current="page"] { color: var(--color-action); }
.tab-bar__label { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
@media (min-width: 64rem) { .tab-bar { display: none; } }
</style>
