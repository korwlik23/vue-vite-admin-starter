<script setup lang="ts">
import { ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import Header from "@/shared/components/shell/Header.vue";
import ShellBrand from "@/shared/components/shell/ShellBrand.vue";

defineProps<{
  email?: string | undefined;
  notificationsHref?: string | undefined;
  profileHref?: string | undefined;
  apiKeysHref?: string | undefined;
  signOut?: (() => Promise<void>) | undefined;
}>();

const { t } = useI18n();
const navigationOpen = ref(false);

/** Called by the sidebar after a link is followed, so the mobile panel gets out of the way. */
function closeNavigation(): void {
  navigationOpen.value = false;
}
</script>

<template>
  <a
    class="skip-link"
    href="#admin-main"
  >
    {{ t("common.skip_to_content") }}
  </a>
  <div
    class="admin-shell"
    @keydown.esc="closeNavigation"
  >
    <aside
      class="admin-shell__aside"
      :data-open="navigationOpen"
    >
      <ShellBrand />
      <nav
        id="admin-navigation"
        class="admin-navigation"
        :aria-label="t('navigation.primary_label')"
      >
        <slot
          name="navigation"
          :close="closeNavigation"
        />
      </nav>
    </aside>
    <div
      v-if="navigationOpen"
      class="admin-shell__scrim"
      aria-hidden="true"
      @click="closeNavigation"
    />
    <div class="admin-shell__main">
      <Header
        :navigation-open="navigationOpen"
        :email="email"
        :notifications-href="notificationsHref"
        :profile-href="profileHref"
        :api-keys-href="apiKeysHref"
        :sign-out="signOut"
        @toggle-navigation="navigationOpen = !navigationOpen"
      >
        <slot name="header" />
      </Header>
      <main
        id="admin-main"
        tabindex="-1"
      >
        <slot />
      </main>
    </div>
    <slot name="tabbar" />
  </div>
</template>

<style scoped>
.skip-link {
  position: fixed;
  top: var(--space-3);
  inset-inline-start: var(--space-3);
  z-index: 100;
  padding: var(--space-3) var(--space-4);
  color: var(--color-text-inverse);
  background: var(--color-action);
  border-radius: var(--radius-md);
  transform: translateY(-180%);
}

.skip-link:focus {
  transform: translateY(0);
}

.admin-shell {
  min-height: 100vh;
}

.admin-shell__aside {
  position: fixed;
  inset-block: 0;
  inset-inline-start: 0;
  z-index: 50;
  display: flex;
  width: min(var(--sidebar-width), 85vw);
  flex-direction: column;
  background: var(--color-sidebar);
  transform: translateX(-100%);
  transition: transform var(--motion-standard) var(--ease-standard);
}

.admin-shell__aside[data-open="true"] {
  transform: translateX(0);
  box-shadow: var(--shadow-overlay);
}

.admin-navigation {
  flex: 1;
  overflow-y: auto;
  scrollbar-color: var(--sidebar-active) transparent;
  scrollbar-width: thin;
  padding: var(--space-2) var(--space-3) var(--space-8);
}

.admin-shell__scrim {
  position: fixed;
  inset: 0;
  z-index: 40;
  background: var(--color-scrim);
}

.admin-shell__main {
  min-width: 0;
}

main {
  min-width: 0;
  padding: clamp(var(--space-4), 3vw, var(--space-10));
}

main:focus {
  outline: none;
}

/* Phones and tablets use the bottom tab bar instead of the sidebar drawer. */
@media (max-width: 63.99rem) {
  .admin-shell__aside,
  .admin-shell__scrim {
    display: none;
  }

  main {
    padding:
      var(--space-4)
      max(var(--space-4), env(safe-area-inset-right))
      calc(var(--compact-tabbar-height) + env(safe-area-inset-bottom) + var(--space-8))
      max(var(--space-4), env(safe-area-inset-left));
  }
}

@media (min-width: 64rem) {
  .admin-shell__aside {
    transform: none;
  }

  .admin-shell__aside[data-open="true"] {
    box-shadow: none;
  }

  .admin-shell__scrim {
    display: none;
  }

  .admin-shell__main {
    margin-inline-start: var(--sidebar-width);
  }
}
</style>
