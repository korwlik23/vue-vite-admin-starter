<script setup lang="ts">
import { computed } from "vue";
import { RouterView } from "vue-router";

import AdminShell from "@/app/layouts/AdminShell.vue";
import type { AdminNavigationItem } from "@/app/navigation";
import Sidebar from "@/shared/components/shell/Sidebar.vue";

const props = withDefaults(defineProps<{
  navigationItems?: readonly AdminNavigationItem[];
  email?: string | undefined;
  signOut?: (() => Promise<void>) | undefined;
}>(), { navigationItems: () => [], email: undefined, signOut: undefined });

const accountHref = (id: string) => props.navigationItems.find((item) => item.id === id)?.href;
const notificationsHref = computed(() => accountHref("notifications"));
const profileHref = computed(() => accountHref("profile"));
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
    <RouterView />
  </AdminShell>
</template>
