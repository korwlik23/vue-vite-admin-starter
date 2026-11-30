<script setup lang="ts">
import { computed } from "vue";

import { useI18n } from "@/i18n/i18n";
import { UiAlert, UiCard } from "@/shared/components/ui";
import UiSubnav from "@/shared/components/ui/UiSubnav.vue";

/** Section sub-navigation, plus a pointer to the phone shell (tab bar, back button, large title). */
const { t } = useI18n();
const items = computed(() => [
  { to: "/ui-components", label: t("components.navigation.components") },
  { to: "/operations/modules", label: t("components.navigation.modules") },
  { to: "/operations/jobs", label: t("components.navigation.jobs") },
]);
</script>

<template>
  <UiCard
    :title="t('components.navigation.title')"
    :description="t('components.navigation.description')"
  >
    <div class="showcase-stack">
      <UiSubnav
        :label="t('components.navigation.label')"
        :items="items"
      />
      <UiAlert>{{ t("components.navigation.shell") }}</UiAlert>
    </div>
  </UiCard>
</template>

<style scoped>
.showcase-stack { display: grid; gap: var(--space-4); }
</style>
