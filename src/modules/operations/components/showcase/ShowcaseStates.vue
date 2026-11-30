<script setup lang="ts">
import { useI18n } from "@/i18n/i18n";
import ErrorState from "@/shared/components/feedback/ErrorState.vue";
import ForbiddenState from "@/shared/components/feedback/ForbiddenState.vue";
import LoadingState from "@/shared/components/feedback/LoadingState.vue";
import { UiButton, UiCard, UiEmptyState } from "@/shared/components/ui";

/** Whole-screen states (loading, empty, error, no access) shown inside cards. */
const { t } = useI18n();
const retry = () => undefined;
</script>

<template>
  <UiCard :title="t('components.loading.title')">
    <LoadingState :label="t('components.loading.label')" />
  </UiCard>
  <UiCard :title="t('components.empty.title')">
    <UiEmptyState
      :title="t('components.empty.heading')"
      :description="t('components.empty.body')"
    >
      <template #action>
        <UiButton size="sm">
          {{ t("components.empty.action") }}
        </UiButton>
      </template>
    </UiEmptyState>
  </UiCard>
  <UiCard :title="t('components.states.error_title')">
    <ErrorState
      heading-level="h2"
      :message="t('components.states.error_message')"
      :retry="retry"
    />
  </UiCard>
  <UiCard :title="t('components.states.forbidden_title')">
    <ForbiddenState heading-level="h2" />
  </UiCard>
</template>
