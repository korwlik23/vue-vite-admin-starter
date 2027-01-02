<script setup lang="ts">
import { useI18n } from "@/i18n/i18n";
import { UiCard, UiProgress, UiSkeleton } from "@/shared/components/ui";

/** Waiting: known and unknown progress, and placeholders. */
const { t } = useI18n();
</script>

<template>
  <UiCard
    :title="t('components.progress.title')"
    :description="t('components.progress.description')"
  >
    <div class="showcase-stack">
      <UiProgress
        :label="t('components.progress.upload')"
        :value="64"
      />
      <UiProgress
        :label="t('components.progress.done')"
        :value="100"
        tone="success"
      />
      <UiProgress :label="t('components.progress.unknown')" />
      <div class="showcase-skeleton">
        <UiSkeleton shape="circle" /><UiSkeleton :lines="3" />
      </div>
    </div>
  </UiCard>
</template>

<style scoped>
.showcase-stack { display: grid; gap: var(--space-5); }
.showcase-skeleton { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: var(--space-4); }
</style>
