<script setup lang="ts">
import { computed } from "vue";
import { RouterView, useRoute } from "vue-router";

import AdminShell from "@/app/layouts/AdminShell.vue";
import { buildCompactTabs, compactBackLink, type AdminNavigationItem } from "@/app/navigation";
import { useI18n } from "@/i18n/i18n";
import CompactNavContext from "@/shared/components/shell/CompactNavContext.vue";
import DesktopNavContext from "@/shared/components/shell/DesktopNavContext.vue";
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
const apiKeysHref = computed(() => accountHref("api-keys"));
const tabs = computed(() => buildCompactTabs(props.navigationItems));

/** The menu entry this route belongs to; the longest match wins, so "/" does not claim every page. */
const current = computed(() => props.navigationItems
  .filter((item) => item.href === route.path || (item.href !== "/" && route.path.startsWith(`${item.href}/`)))
  .sort((left, right) => right.href.length - left.href.length)[0]);

/**
 * On phones the navigation bar gets an iOS back link: a sub-page (/users/new) goes back to its screen,
 * and a screen reached from a section's menu page goes back to that menu. Tab roots have none.
 */
const back = computed(() => {
  const link = compactBackLink(route.path, tabs.value);
  return link ? { href: link.href, label: t(link.labelKey) } : undefined;
});
</script>

<template>
  <AdminShell
    :email="email"
    :notifications-href="notificationsHref"
    :profile-href="profileHref"
    :api-keys-href="apiKeysHref"
    :sign-out="signOut"
  >
    <template #navigation="{ close }">
      <Sidebar
        :items="props.navigationItems"
        @navigate="close"
      />
    </template>
    <template #header>
      <DesktopNavContext
        v-if="current"
        :section="t(`navigation.group.${current.group}`)"
        :page="t(current.labelKey)"
      />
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
