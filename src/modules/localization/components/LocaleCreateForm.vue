<script setup lang="ts">
import { reactive } from "vue";

import { useI18n } from "@/i18n/i18n";
import type { NewLocale } from "@/modules/localization/composables/useLocaleRegistry";
import { UiButton, UiCard, UiField, UiInput, UiSelect } from "@/shared/components/ui";

const props = defineProps<{ busy: boolean; submit: (input: NewLocale) => Promise<boolean> }>();

const { t } = useI18n();
const draft = reactive<NewLocale>({ code: "", name: "", direction: "ltr" });

async function onSubmit(): Promise<void> {
  if (await props.submit({ ...draft })) {
    draft.code = "";
    draft.name = "";
    draft.direction = "ltr";
  }
}
</script>

<template>
  <UiCard
    :title="t('locales.create.title')"
    :description="t('locales.create.description')"
  >
    <form
      class="locale-form"
      :aria-label="t('locales.create.title')"
      @submit.prevent="onSubmit"
    >
      <UiField
        id="locale-code"
        :label="t('locales.field.code')"
        :hint="t('locales.field.code_hint')"
        required
      >
        <UiInput
          id="locale-code"
          v-model="draft.code"
          class="mono"
          autocomplete="off"
          placeholder="th"
          required
        />
      </UiField>
      <UiField
        id="locale-name"
        :label="t('locales.field.name')"
        required
      >
        <UiInput
          id="locale-name"
          v-model="draft.name"
          autocomplete="off"
          placeholder="ไทย"
          required
        />
      </UiField>
      <UiField
        id="locale-direction"
        :label="t('locales.field.direction')"
      >
        <UiSelect
          id="locale-direction"
          v-model="draft.direction"
        >
          <option value="ltr">
            {{ t("locales.direction.ltr") }}
          </option>
          <option value="rtl">
            {{ t("locales.direction.rtl") }}
          </option>
        </UiSelect>
      </UiField>
      <div class="locale-form__submit">
        <UiButton
          type="submit"
          :loading="busy"
          :loading-label="t('locales.create.submit')"
        >
          {{ t("locales.create.submit") }}
        </UiButton>
      </div>
    </form>
  </UiCard>
</template>

<style scoped>
.locale-form {
  display: grid;
  grid-template-columns: minmax(0, 10rem) minmax(0, 1fr) minmax(0, 12rem) auto;
  align-items: start;
  gap: var(--space-3);
}

/* Line the button up with the inputs, not with the hint under the first field. */
.locale-form__submit { padding-top: calc(var(--text-sm) * 1.5 + var(--space-1)); }

@media (max-width: 48rem) {
  .locale-form { grid-template-columns: minmax(0, 1fr); }
  .locale-form__submit { padding-top: 0; }
}
</style>
