<script setup lang="ts">
import { useI18n } from "@/i18n/i18n";
import { UiCard, UiStat } from "@/shared/components/ui";

/** Headline numbers; a rise can be good or bad. */
const { t, formatNumber } = useI18n();
</script>

<template>
  <UiCard
    :title="t('components.stats.title')"
    :description="t('components.stats.description')"
  >
    <div class="showcase-stats">
      <UiStat
        :label="t('components.stats.visits')"
        :value="formatNumber(18240)"
        change="12%"
        trend="up"
        tone="good"
        :hint="t('components.stats.compared')"
      />
      <UiStat
        :label="t('components.stats.errors')"
        :value="formatNumber(37)"
        change="8%"
        trend="up"
        tone="bad"
        :hint="t('components.stats.compared')"
      />
      <UiStat
        :label="t('components.stats.pages')"
        :value="formatNumber(126)"
        :hint="t('components.stats.pages_hint')"
      />
    </div>
  </UiCard>
</template>

<style scoped>
.showcase-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 13rem), 1fr)); gap: var(--space-3); }
</style>
