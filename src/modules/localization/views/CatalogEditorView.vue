<script setup lang="ts">
import { computed } from "vue";

import { useI18n } from "@/i18n/i18n";
import CatalogEntryEditor from "@/modules/localization/components/CatalogEntryEditor.vue";
import CatalogTransferActions from "@/modules/localization/components/CatalogTransferActions.vue";
import { knownCategories, useCatalogEditor } from "@/modules/localization/composables/useCatalogEditor";
import type { APIClient } from "@/shared/api/client";
import LoadingState from "@/shared/components/feedback/LoadingState.vue";
import MutationNotices from "@/shared/components/feedback/MutationNotices.vue";
import {
  UiBadge, UiButton, UiCard, UiEmptyState, UiField, UiInput, UiPage, UiPageHeader, UiSearchInput, UiSelect,
} from "@/shared/components/ui";

/** Edit one language × section of the translation catalog, with version-checked saves. */
const props = defineProps<{ client: APIClient }>();

const { t, formatNumber } = useI18n();
const state = useCatalogEditor(props.client);
const keyCount = computed(() => Object.keys(state.entries.value).length);
</script>

<template>
  <UiPage>
    <UiPageHeader
      :title="t('catalog.title')"
      :description="t('catalog.summary')"
    >
      <template
        v-if="state.opened.value"
        #actions
      >
        <UiBadge :variant="state.dirty.value ? 'warning' : 'neutral'">
          {{ state.dirty.value ? t("catalog.status.unsaved") : t("catalog.status.version", { version: state.version.value }) }}
        </UiBadge>
      </template>
    </UiPageHeader>

    <MutationNotices
      :notice="state.notice.value"
      :error="state.errorMessage.value"
    />

    <form
      class="catalog-filter"
      :aria-label="t('catalog.filter.label')"
      @submit.prevent="state.requestLoad"
    >
      <UiField
        id="catalog-locale"
        :label="t('catalog.field.locale')"
      >
        <UiSelect
          id="catalog-locale"
          v-model="state.locale.value"
        >
          <option
            v-for="item in state.enabledLocales.value"
            :key="item.id"
            :value="item.code"
          >
            {{ item.name }} ({{ item.code }})
          </option>
        </UiSelect>
      </UiField>
      <UiField
        id="catalog-category"
        :label="t('catalog.field.category')"
        required
      >
        <UiInput
          id="catalog-category"
          v-model="state.category.value"
          class="mono"
          list="catalog-categories"
          autocomplete="off"
          required
        />
        <datalist id="catalog-categories">
          <option
            v-for="item in knownCategories"
            :key="item"
            :value="item"
          />
        </datalist>
      </UiField>
      <UiButton
        type="submit"
        variant="secondary"
        :disabled="state.loading.value || !state.locale.value"
      >
        {{ t("catalog.filter.submit") }}
      </UiButton>
    </form>

    <LoadingState
      v-if="state.loading.value"
      :label="t('catalog.loading')"
    />
    <UiEmptyState
      v-else-if="state.enabledLocales.value.length === 0"
      :title="t('catalog.no_locales_title')"
      :description="t('catalog.no_locales_body')"
    />
    <UiCard
      v-else-if="state.opened.value"
      :title="t('catalog.entries.title', { category: state.opened.value.category, locale: state.openedLocaleName.value })"
      :description="t('catalog.entries.description', { count: formatNumber(keyCount) })"
    >
      <div class="editor-stack">
        <UiField
          id="catalog-filter"
          class="key-filter"
          :label="t('catalog.field.filter')"
        >
          <UiSearchInput
            id="catalog-filter"
            v-model="state.keyFilter.value"
            :label="t('catalog.field.filter')"
            autocomplete="off"
            placeholder="actions"
          />
        </UiField>
        <CatalogEntryEditor
          v-model="state.entries.value"
          :filter="state.keyFilter.value"
          :disabled="state.saving.value"
        />
        <div class="editor-actions">
          <UiButton
            type="button"
            :loading="state.saving.value"
            :loading-label="t('catalog.saving')"
            :disabled="!state.dirty.value"
            @click="state.saveCatalog"
          >
            {{ t("catalog.save") }}
          </UiButton>
          <CatalogTransferActions
            :transferring="state.transferring.value"
            :disabled="state.saving.value"
            @export="state.downloadCatalog"
            @import="state.importFromFile"
          />
        </div>
      </div>
    </UiCard>
  </UiPage>
</template>

<style scoped>
.catalog-filter {
  display: grid;
  grid-template-columns: minmax(0, 16rem) minmax(0, 14rem) auto;
  justify-content: start;
  align-items: end;
  gap: var(--space-3);
}
.editor-stack { display: grid; gap: var(--space-4); }
.key-filter { max-width: 20rem; }
.editor-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  padding-top: var(--space-4);
  border-top: 1px solid var(--color-border);
}
@media (max-width: 40rem) {
  .catalog-filter { grid-template-columns: minmax(0, 1fr); }
  .catalog-filter > :last-child { justify-self: start; }
}
</style>
