<script setup lang="ts">
import { computed } from "vue";

import { useI18n } from "@/i18n/i18n";
import { publishingTabs } from "@/modules/publishing/content-status";
import UiSubnav from "@/shared/components/ui/UiSubnav.vue";

/** Content / Review / Schedules switcher shown on every publishing screen. */
const { t } = useI18n();
const items = computed(() => publishingTabs.map((tab) => ({ to: tab.to, label: t(tab.key) })));
</script>

<template>
  <UiSubnav
    :label="t('publishing.tabs.label')"
    :items="items"
  />
</template>
