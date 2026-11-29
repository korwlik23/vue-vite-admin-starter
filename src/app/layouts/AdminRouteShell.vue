<script setup lang="ts">
import { computed } from "vue";
import { RouterView, useRoute } from "vue-router";

import AdminShell from "@/app/layouts/AdminShell.vue";
import { buildCompactTabs, compactGroupHref, pathBelongsTo, type AdminNavigationItem } from "@/app/navigation";
import { useI18n } from "@/i18n/i18n";
import CompactNavContext from "@/shared/components/shell/CompactNavContext.vue";
import MobileTabBar from "@/shared/components/shell/MobileTabBar.vue";
import Sidebar from "@/shared/components/shell/Sidebar.vue";

const props = withDefaults(defineProps<{
  navigationItems?: readonly AdminNavigationItem[];
  email?: string | undefined;
  signOut?: (() => Promise<void>) | undefined;
}>(), { navigationItems: () => [], email: undefined, signOut: undefined });

const { t } = useI18n();
const route = useRoute();
const accountHref = (id: string) => props.navigationItems.find((item) => item.id === id)?.href;
const notificationsHref = computed(() => accountHref("notifications"));
const profileHref = computed(() => accountHref("profile"));
const tabs = computed(() => buildCompactTabs(props.navigationItems));

/**
 * On phones the navigation bar gets an iOS back link: a sub-page (/users/new) goes back to its screen,
 * and a screen reached from a section's menu page goes back to that menu. Tab roots have none.
 */
const back = computed(() => {
  for (const tab of tabs.value) {
    const item = tab.items.find((candidate) => pathBelongsTo(route.path, candidate.href));
    if (!item) continue;
    if (route.path !== item.href) return { href: item.href, label: t(item.labelKey) };
    const menu = compactGroupHref(tab.group);
    if (tab.href === menu) return { href: menu, label: t(`navigation.group.${tab.group}`) };
    return undefined;
  }
  return undefined;
});
</script>

<template>
  <AdminShell
    :email="email"
    :notifications-href="notificationsHref"
    :profile-href="profileHref"
    :sign-out="signOut"
  >
    <template #navigation="{ close }">
      <Sidebar
        :items="props.navigationItems"
        @navigate="close"
      />
    </template>
    <template #header>
      <CompactNavContext
        :back-href="back?.href"
        :back-label="back?.label"
      />
    </template>
    <RouterView />
    <template #tabbar>
      <MobileTabBar :tabs="tabs" />
    </template>
  </AdminShell>
</template>
