<script setup lang="ts">
import { Bell, Menu } from "@lucide/vue";
import { RouterLink } from "vue-router";

import { useI18n } from "@/i18n/i18n";
import LocaleSwitcher from "@/shared/components/shell/LocaleSwitcher.vue";
import UserMenu from "@/shared/components/shell/UserMenu.vue";

defineProps<{
  navigationOpen?: boolean;
  email?: string | undefined;
  notificationsHref?: string | undefined;
  profileHref?: string | undefined;
  signOut?: (() => Promise<void>) | undefined;
}>();

defineEmits<{
  toggleNavigation: [];
}>();

const { t } = useI18n();
</script>

<template>
  <header class="admin-header">
    <button
      type="button"
      class="admin-header__toggle"
      :aria-label="t('navigation.toggle')"
      aria-controls="admin-navigation"
      :aria-expanded="navigationOpen"
      @click="$emit('toggleNavigation')"
    >
      <Menu
        :size="20"
        aria-hidden="true"
      />
    </button>
    <div class="admin-header__context">
      <slot />
    </div>
    <div class="admin-header__end">
      <LocaleSwitcher />
      <RouterLink
        v-if="notificationsHref"
        :to="notificationsHref"
        class="admin-header__icon-link"
        :aria-label="t('navigation.item.notifications')"
      >
        <Bell
          :size="18"
          aria-hidden="true"
        />
      </RouterLink>
      <UserMenu
        v-if="email"
        :email="email"
        :profile-href="profileHref"
        :sign-out="signOut"
      />
    </div>
  </header>
</template>

<style scoped>
.admin-header {
  position: sticky;
  top: 0;
  z-index: 30;
  display: flex;
  min-height: var(--header-height);
  align-items: center;
  gap: var(--space-3);
  padding-inline: clamp(var(--space-3), 3vw, var(--space-8));
  border-bottom: 1px solid var(--color-border);
  background: var(--color-surface-overlay);
  backdrop-filter: blur(8px);
}

.admin-header__toggle,
.admin-header__icon-link {
  display: inline-grid;
  width: var(--control-height-md);
  height: var(--control-height-md);
  flex: none;
  place-items: center;
  border: 1px solid transparent;
  border-radius: var(--radius-sm);
  color: var(--color-text-muted);
  background: transparent;
  cursor: pointer;
}

.admin-header__toggle {
  border-color: var(--color-border);
}

.admin-header__toggle:hover,
.admin-header__icon-link:hover {
  color: var(--color-text);
  background: var(--color-surface);
}

.admin-header__context {
  min-width: 0;
  flex: 1;
}

.admin-header__end {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

@media (min-width: 64rem) {
  .admin-header__toggle {
    display: none;
  }
}
</style>
