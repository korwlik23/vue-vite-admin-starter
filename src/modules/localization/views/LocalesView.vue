<script setup lang="ts">
import { useI18n } from "@/i18n/i18n";
import LocaleCreateForm from "@/modules/localization/components/LocaleCreateForm.vue";
import LocalesList from "@/modules/localization/components/LocalesList.vue";
import LocalesTable from "@/modules/localization/components/LocalesTable.vue";
import { useLocaleRegistry } from "@/modules/localization/composables/useLocaleRegistry";
import type { APIClient } from "@/shared/api/client";
import MutationNotices from "@/shared/components/feedback/MutationNotices.vue";
import ScreenState from "@/shared/components/feedback/ScreenState.vue";
import { UiCard, UiEmptyState, UiPage, UiPageHeader } from "@/shared/components/ui";
import { useCompactLayout } from "@/shared/composables/useCompactLayout";

/** Which languages exist, which are on, which visitors can pick, and which one is the default. */
const props = defineProps<{ client: APIClient }>();

const { t } = useI18n();
const registry = useLocaleRegistry(props.client);
const { locales, loading, error, mutation } = registry;
const compact = useCompactLayout();
</script>

<template>
  <UiPage>
    <UiPageHeader
      :title="t('locales.title')"
      :description="t('locales.summary')"
    />
    <MutationNotices
      :notice="mutation.notice.value"
      :error="mutation.error.value"
    />
    <ScreenState
      :loading="loading"
      :error="error"
      :retry="registry.load"
      :loading-label="t('locales.loading')"
    >
      <LocalesList
        v-if="compact && locales.length > 0"
        :locales="locales"
        :busy="mutation.busy.value"
        @enable="registry.setEnabled"
        @select="registry.setSelectable"
        @default="registry.makeDefault"
      />
      <UiCard
        v-else
        :title="t('locales.list.title')"
      >
        <UiEmptyState
          v-if="locales.length === 0"
          :title="t('locales.empty_title')"
          :description="t('locales.empty_body')"
        />
        <LocalesTable
          v-else
          :locales="locales"
          :busy="mutation.busy.value"
          @enable="registry.setEnabled"
          @select="registry.setSelectable"
          @default="registry.makeDefault"
        />
      </UiCard>
      <LocaleCreateForm
        :busy="mutation.busy.value === 'new'"
        :submit="registry.add"
      />
    </ScreenState>
  </UiPage>
</template>
