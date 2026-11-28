<script setup lang="ts">
import type { AdminNavigationItem } from "@/app/navigation";
import { useI18n } from "@/i18n/i18n";
import QuickActions from "@/modules/operations/components/QuickActions.vue";
import SystemFacts from "@/modules/operations/components/SystemFacts.vue";
import ErrorState from "@/shared/components/feedback/ErrorState.vue";
import LoadingState from "@/shared/components/feedback/LoadingState.vue";
import UiPage from "@/shared/components/ui/UiPage.vue";
import UiPageHeader from "@/shared/components/ui/UiPageHeader.vue";

/** Home of the Admin: what this person can do next, and what this installation has on. */
withDefaults(
  defineProps<{
    state: "loading" | "error" | "success";
    account?: { name: string; slug: string } | undefined;
    enabledModules?: string[];
    navigationItems?: readonly AdminNavigationItem[];
    retry: () => void;
  }>(),
  {
    account: undefined,
    enabledModules: () => [],
    navigationItems: () => [],
  },
);

const { t } = useI18n();
</script>

<template>
  <LoadingState
    v-if="state === 'loading'"
    :label="t('dashboard.loading')"
  />
  <ErrorState
    v-else-if="state === 'error'"
    :retry="retry"
  />
  <UiPage v-else>
    <UiPageHeader
      :title="t('dashboard.greeting')"
      :description="t('dashboard.summary')"
    />
    <section
      class="dashboard-section"
      aria-labelledby="quick-actions-title"
    >
      <h2
        id="quick-actions-title"
        class="dashboard-section__title"
      >
        {{ t("dashboard.quick.title") }}
      </h2>
      <QuickActions :navigation-items="navigationItems" />
    </section>
    <section
      class="dashboard-section"
      aria-labelledby="system-title"
    >
      <h2
        id="system-title"
        class="dashboard-section__title"
      >
        {{ t("dashboard.system.title") }}
      </h2>
      <SystemFacts
        :account="account"
        :enabled-modules="enabledModules"
      />
    </section>
  </UiPage>
</template>

<style scoped>
.dashboard-section {
  display: grid;
  gap: var(--space-3);
}

.dashboard-section__title {
  margin: 0;
  color: var(--color-text-muted);
  font-size: var(--text-sm);
  font-weight: 600;
}
</style>
