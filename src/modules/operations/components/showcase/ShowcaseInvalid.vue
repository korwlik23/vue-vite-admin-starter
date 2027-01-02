<script setup lang="ts">
import { ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import { UiCard, UiCombobox, UiDateTimePicker, UiField, UiFileInput, UiNumberInput, UiPasswordInput, UiPinInput, UiTagsInput } from "@/shared/components/ui";

/** How every kind of input looks when its value is refused: `error` on UiField, `invalid` on the input. */
const { t } = useI18n();
const password = ref("1234");
const plan = ref("");
const publishAt = ref("");
const seats = ref(0);
const tags = ref<string[]>([]);
const code = ref("123");
const plans = [{ value: "team", label: "Team" }, { value: "business", label: "Business" }];
</script>

<template>
  <UiCard
    :title="t('components.invalid.title')"
    :description="t('components.invalid.description')"
  >
    <div class="showcase-invalid">
      <UiField
        id="invalid-password"
        :label="t('components.text_inputs.password')"
        :error="t('components.invalid.password')"
      >
        <UiPasswordInput
          id="invalid-password"
          v-model="password"
          autocomplete="off"
          invalid
          aria-describedby="invalid-password-error"
        />
      </UiField>
      <UiField
        id="invalid-plan"
        :label="t('components.invalid.plan_label')"
        :error="t('components.invalid.plan')"
      >
        <UiCombobox
          id="invalid-plan"
          v-model="plan"
          :options="plans"
          :placeholder="t('components.invalid.plan_placeholder')"
          invalid
        />
      </UiField>
      <UiField
        id="invalid-publish-at"
        :label="t('components.pickers.publish_at')"
        :error="t('components.invalid.publish_at')"
      >
        <UiDateTimePicker
          id="invalid-publish-at"
          v-model="publishAt"
          invalid
        />
      </UiField>
      <UiField
        id="invalid-seats"
        :label="t('components.invalid.seats_label')"
        :error="t('components.invalid.seats')"
      >
        <UiNumberInput
          id="invalid-seats"
          v-model="seats"
          :min="0"
          invalid
        />
      </UiField>
      <UiField
        id="invalid-tags"
        :label="t('components.pickers.tags')"
        :error="t('components.invalid.tags')"
      >
        <UiTagsInput
          id="invalid-tags"
          v-model="tags"
          :placeholder="t('components.pickers.tags_placeholder')"
          invalid
        />
      </UiField>
      <UiField
        id="invalid-file"
        :label="t('components.invalid.file_label')"
        :error="t('components.invalid.file')"
      >
        <UiFileInput
          id="invalid-file"
          invalid
        />
      </UiField>
      <UiField
        id="invalid-code"
        :label="t('components.text_inputs.code')"
        :error="t('components.invalid.code')"
      >
        <UiPinInput
          id="invalid-code"
          v-model="code"
          invalid
        />
      </UiField>
    </div>
  </UiCard>
</template>

<style scoped>
.showcase-invalid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(18rem, 100%), 1fr)); gap: var(--space-5) var(--space-6); }
</style>
