<script setup lang="ts">
import { ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import { UiCard, UiField, UiInput, UiInputGroup, UiNumberInput, UiPasswordInput, UiPinInput, UiSearchInput } from "@/shared/components/ui";

/** Inputs with something extra: clear, reveal, fixed text, steps and a code. */
const { t } = useI18n();
const search = ref("");
const password = ref("");
const address = ref("baan.example");
const copies = ref(2);
const code = ref("");
</script>

<template>
  <UiCard
    :title="t('components.text_inputs.title')"
    :description="t('components.text_inputs.description')"
  >
    <div class="showcase-stack">
      <UiSearchInput
        id="showcase-search"
        v-model="search"
        :label="t('components.text_inputs.search')"
      />
      <UiField
        id="showcase-password"
        :label="t('components.text_inputs.password')"
      >
        <UiPasswordInput
          id="showcase-password"
          v-model="password"
          autocomplete="off"
        />
      </UiField>
      <UiField
        id="showcase-address"
        :label="t('components.text_inputs.address')"
      >
        <UiInputGroup prefix="https://">
          <UiInput
            id="showcase-address"
            v-model="address"
          />
        </UiInputGroup>
      </UiField>
      <UiField
        id="showcase-copies"
        :label="t('components.text_inputs.number')"
        :hint="t('components.text_inputs.number_hint')"
      >
        <UiNumberInput
          id="showcase-copies"
          v-model="copies"
          :min="1"
          :max="10"
        />
      </UiField>
      <div
        class="showcase-code"
        role="group"
        :aria-label="t('components.text_inputs.code')"
      >
        <span aria-hidden="true">{{ t("components.text_inputs.code") }}</span>
        <UiPinInput
          id="showcase-code"
          v-model="code"
        />
      </div>
    </div>
  </UiCard>
</template>

<style scoped>
.showcase-stack { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-4); }
.showcase-code { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-2); font-size: var(--text-sm); font-weight: 600; }
</style>
