<script setup lang="ts">
import { computed } from "vue";

import { useI18n } from "@/i18n/i18n";
import UiSubnav from "@/shared/components/ui/UiSubnav.vue";

/** Defaults & audits / Redirects switcher on the SEO screens. */
const { t } = useI18n();
const items = computed(() => [
  { to: "/discoverability", label: t("seo.tabs.settings") },
  { to: "/discoverability/redirects", label: t("seo.tabs.redirects") },
]);
</script>

<template>
  <UiSubnav
    :label="t('seo.tabs.label')"
    :items="items"
  />
</template>
