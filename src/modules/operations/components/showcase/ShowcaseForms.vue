<script setup lang="ts">
import { ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import { UiCard, UiField, UiFileInput, UiInput, UiSelect, UiTextarea } from "@/shared/components/ui";
import UiLocaleSelect, { type LocaleOption } from "@/shared/components/ui/UiLocaleSelect.vue";

/** Every field control inside UiField, including the error state. */
const { t } = useI18n();
const title = ref(t("components.forms.field_title_value"));
const locale = ref("en");
const siteLocale = ref("locale-th");
const body = ref(t("components.forms.field_body_value"));
const siteLocales: readonly LocaleOption[] = [
  { id: "locale-th", code: "th", name: "ไทย" },
  { id: "locale-en", code: "en", name: "English" },
];
</script>

<template>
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
        id="showcase-site-locale"
        :label="t('components.forms.field_site_locale')"
        :hint="t('components.forms.field_site_locale_hint')"
      >
        <UiLocaleSelect
          id="showcase-site-locale"
          v-model="siteLocale"
          :locales="siteLocales"
        />
      </UiField>
      <UiField
        id="showcase-file"
        :label="t('components.forms.field_file')"
        :hint="t('components.forms.field_file_hint')"
      >
        <UiFileInput
          id="showcase-file"
          accept="image/*"
        />
      </UiField>
      <UiField
        id="showcase-body"
        class="form-grid__wide"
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
</template>

<style scoped>
.form-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-4); }
.form-grid__wide { grid-column: 1 / -1; }
@media (max-width: 48rem) {
  .form-grid { grid-template-columns: minmax(0, 1fr); }
}
</style>
