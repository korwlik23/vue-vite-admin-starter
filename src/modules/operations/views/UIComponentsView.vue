<script setup lang="ts">
import { ref } from "vue";

import { useI18n } from "@/i18n/i18n";

import LoadingState from "@/shared/components/feedback/LoadingState.vue";
import {
  UiBadge, UiButton, UiCard, UiCheckbox, UiEmptyState, UiField, UiInput,
  UiPage, UiPageHeader, UiRadio, UiSelect, UiTextarea,
} from "@/shared/components/ui";

const { t } = useI18n();
const title = ref(t("components.forms.field_title_value"));
const locale = ref("en");
const body = ref(t("components.forms.field_body_value"));
const enabled = ref(true);
const density = ref("comfortable");
</script>

<template>
  <UiPage>
    <UiPageHeader
      :title="t('components.title')"
      :description="t('components.summary')"
    />
    <section
      class="showcase-grid"
      :aria-label="t('components.examples')"
    >
      <UiCard
        :title="t('components.buttons.title')"
        :description="t('components.buttons.description')"
      >
        <div class="example-row">
          <UiButton>{{ t("components.buttons.primary") }}</UiButton>
          <UiButton variant="secondary">
            {{ t("components.buttons.secondary") }}
          </UiButton>
          <UiButton
            variant="ghost"
            size="sm"
          >
            {{ t("components.buttons.ghost") }}
          </UiButton>
          <UiButton
            variant="danger"
            size="sm"
          >
            {{ t("components.buttons.danger") }}
          </UiButton>
          <UiButton
            loading
            :loading-label="t('components.buttons.saving')"
          >
            {{ t("components.buttons.loading") }}
          </UiButton>
        </div>
      </UiCard>

      <UiCard
        :title="t('components.status.title')"
        :description="t('components.status.description')"
      >
        <div class="example-row">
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
        :title="t('components.selection.title')"
        :description="t('components.selection.description')"
      >
        <div class="selection-stack">
          <UiCheckbox v-model="enabled">
            {{ t("components.selection.preview") }}
          </UiCheckbox>
          <div class="example-row">
            <UiRadio
              v-model="density"
              value="comfortable"
              name="density"
            >
              {{ t("components.selection.comfortable") }}
            </UiRadio>
            <UiRadio
              v-model="density"
              value="compact"
              name="density"
            >
              {{ t("components.selection.compact") }}
            </UiRadio>
          </div>
        </div>
      </UiCard>

      <UiCard
        :title="t('components.forms.title')"
        :description="t('components.forms.description')"
      >
        <div class="form-grid">
          <UiField
            id="showcase-title"
            :label="t('components.forms.field_title')"
            required
            :hint="t('components.forms.field_title_hint')"
          >
            <UiInput
              id="showcase-title"
              v-model="title"
              required
            />
          </UiField>
          <UiField
            id="showcase-locale"
            :label="t('components.forms.field_locale')"
          >
            <UiSelect
              id="showcase-locale"
              v-model="locale"
            >
              <option value="en">
                English
              </option>
              <option value="th">
                ไทย
              </option>
            </UiSelect>
          </UiField>
          <UiField
            id="showcase-body"
            :label="t('components.forms.field_body')"
            :error="t('components.forms.field_body_error')"
          >
            <UiTextarea
              id="showcase-body"
              v-model="body"
              invalid
              aria-describedby="showcase-body-error"
            />
          </UiField>
        </div>
      </UiCard>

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
    </section>
  </UiPage>
</template>

<style scoped>
.showcase-grid { display: grid; gap: var(--space-4); grid-template-columns: repeat(2, minmax(0, 1fr)); }
.showcase-grid > :nth-child(3) { grid-column: 1 / -1; }
.example-row { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3); }
.selection-stack { display: grid; gap: var(--space-3); }
.form-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-4); }
.form-grid > :last-child { grid-column: 1 / -1; }
@media (max-width: 48rem) {
  .showcase-grid, .form-grid { grid-template-columns: minmax(0, 1fr); }
  .showcase-grid > :nth-child(3), .form-grid > :last-child { grid-column: auto; }
}
</style>
