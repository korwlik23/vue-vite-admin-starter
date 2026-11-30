<script setup lang="ts">
import { useI18n } from "@/i18n/i18n";
import MutationNotices from "@/shared/components/feedback/MutationNotices.vue";
import { UiAlert, UiBadge, UiCard } from "@/shared/components/ui";

/** Status badges, the four alert variants and the after-save notice. */
const { t } = useI18n();
</script>

<template>
  <UiCard
    :title="t('components.status.title')"
    :description="t('components.status.description')"
  >
    <div class="showcase-row">
      <UiBadge>{{ t("components.status.draft") }}</UiBadge>
      <UiBadge variant="info">
        {{ t("components.status.review") }}
      </UiBadge>
      <UiBadge variant="success">
        {{ t("components.status.published") }}
      </UiBadge>
      <UiBadge variant="warning">
        {{ t("components.status.scheduled") }}
      </UiBadge>
      <UiBadge variant="danger">
        {{ t("components.status.failed") }}
      </UiBadge>
    </div>
  </UiCard>

  <UiCard
    :title="t('components.alerts.title')"
    :description="t('components.alerts.description')"
  >
    <div class="showcase-stack">
      <UiAlert :title="t('components.alerts.info_title')">
        {{ t("components.alerts.info") }}
      </UiAlert>
      <UiAlert
        variant="success"
        :title="t('components.alerts.success_title')"
      >
        {{ t("components.alerts.success") }}
      </UiAlert>
      <UiAlert
        variant="warning"
        :title="t('components.alerts.warning_title')"
      >
        {{ t("components.alerts.warning") }}
      </UiAlert>
      <UiAlert
        variant="danger"
        :title="t('components.alerts.danger_title')"
      >
        {{ t("components.alerts.danger") }}
      </UiAlert>
      <p class="showcase-label">
        {{ t("components.alerts.notice") }}
      </p>
      <MutationNotices :notice="t('components.alerts.notice_text')" />
    </div>
  </UiCard>
</template>

<style scoped>
.showcase-stack { display: grid; gap: var(--space-3); }
.showcase-row { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3); }
.showcase-label { margin: var(--space-2) 0 0; color: var(--color-text-muted); font-size: var(--text-sm); }
</style>
