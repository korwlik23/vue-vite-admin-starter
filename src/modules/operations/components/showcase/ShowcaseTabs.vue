<script setup lang="ts">
import { computed, ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import { UiBreadcrumb, UiCard, UiPagination, UiTabs } from "@/shared/components/ui";

/** Moving inside a screen: where you are, tabs and pages of a list. */
const { t } = useI18n();
const tab = ref<"details" | "history">("details");
const tabs = computed(() => [
  { value: "details" as const, label: t("components.tabs.details") },
  { value: "history" as const, label: t("components.tabs.history"), count: 3 },
]);
const page = ref(4);
</script>

<template>
  <UiCard
    :title="t('components.tabs.title')"
    :description="t('components.tabs.description')"
  >
    <div class="showcase-stack">
      <UiBreadcrumb :items="[{ label: t('components.tabs.home'), to: '/' }, { label: t('components.navigation.modules'), to: '/operations/modules' }, { label: t('components.tabs.current') }]" />
      <UiTabs
        v-model="tab"
        :items="tabs"
        :label="t('components.tabs.label')"
      >
        <template #details>
          {{ t("components.tabs.details_text") }}
        </template>
        <template #history>
          {{ t("components.tabs.history_text") }}
        </template>
      </UiTabs>
      <UiPagination
        v-model:page="page"
        :page-count="12"
      />
    </div>
  </UiCard>
</template>

<style scoped>
.showcase-stack { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-5); }
</style>
