<script setup lang="ts">
import { Check } from "@lucide/vue";

import { useI18n } from "@/i18n/i18n";
import AuthPreview from "@/modules/identity/components/AuthPreview.vue";
import LocaleSwitcher from "@/shared/components/shell/LocaleSwitcher.vue";

/** Frame for signed-out screens (sign in, second step): form on one side, product on the other. */
const { t } = useI18n();
const points = ["aside.point_content", "aside.point_people", "aside.point_languages"] as const;
</script>

<template>
  <div class="auth-layout">
    <main
      id="admin-main"
      class="auth-layout__main"
    >
      <div class="auth-layout__top">
        <span class="auth-layout__brand">
          <span
            class="auth-layout__mark"
            aria-hidden="true"
          ><span /></span>
          {{ t("common.brand.name") }}
        </span>
        <LocaleSwitcher />
      </div>
      <div class="auth-layout__panel">
        <slot />
      </div>
    </main>
    <aside class="auth-layout__aside">
      <AuthPreview />
      <div class="auth-layout__aside-inner">
        <p class="auth-layout__aside-title">
          {{ t("auth.aside.title") }}
        </p>
        <p class="auth-layout__aside-body">
          {{ t("auth.aside.body") }}
        </p>
        <ul class="auth-layout__points">
          <li
            v-for="point in points"
            :key="point"
          >
            <Check
              :size="16"
              aria-hidden="true"
            />
            {{ t(`auth.${point}`) }}
          </li>
        </ul>
      </div>
    </aside>
  </div>
</template>

<style scoped>
.auth-layout {
  display: grid;
  min-height: 100vh;
  background: var(--color-surface);
}

.auth-layout__main {
  display: grid;
  grid-template-rows: auto 1fr;
  padding: var(--space-5) clamp(var(--space-5), 6vw, var(--space-16));
}

.auth-layout__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
}

.auth-layout__brand {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--text-sm);
  font-weight: 600;
}

.auth-layout__mark {
  display: grid;
  width: 1.6rem;
  height: 1.6rem;
  place-items: center;
  border-radius: var(--radius-sm);
  background: var(--color-action);
}

.auth-layout__mark span {
  width: 0.5rem;
  height: 0.5rem;
  border-radius: var(--radius-pill);
  background: var(--color-text-inverse);
}

.auth-layout__panel {
  display: grid;
  align-content: center;
  width: min(100%, 24rem);
  margin-inline: auto;
  padding-block: var(--space-12);
}

.auth-layout__aside {
  display: none;
}

@media (min-width: 64rem) {
  .auth-layout {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  }

  .auth-layout__aside {
    display: grid;
    align-content: center;
    gap: var(--space-10);
    margin: var(--space-3);
    padding: clamp(var(--space-8), 5vw, var(--space-16));
    border-radius: var(--radius-xl);
    background: var(--color-sidebar);
  }
}

.auth-layout__aside-inner {
  display: grid;
  gap: var(--space-4);
  max-width: 28rem;
}

.auth-layout__aside-title {
  color: var(--sidebar-text-strong);
  margin: 0;
  font-size: var(--text-2xl);
  font-weight: 600;
  letter-spacing: -0.02em;
  line-height: var(--line-tight);
}

.auth-layout__aside-body {
  margin: 0;
  color: var(--sidebar-text);
}

.auth-layout__points {
  display: grid;
  gap: var(--space-2);
  margin: var(--space-2) 0 0;
  padding: 0;
  list-style: none;
  color: var(--sidebar-text-strong);
  font-size: 0.9375rem;
}

.auth-layout__points li {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.auth-layout__points svg {
  color: var(--sidebar-accent);
}
</style>
