<script setup lang="ts">
import { ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import { UiCard, UiCombobox, UiDatePicker, UiDateTimePicker, UiField, UiSlider, UiTagsInput, UiTimeInput } from "@/shared/components/ui";

/** Choosing from a long list, a calendar or a range, and typing several tags. */
const { t } = useI18n();
const zone = ref("Asia/Bangkok");
const zones = [
  { value: "Asia/Bangkok", label: "Bangkok", hint: "UTC+7" },
  { value: "Asia/Singapore", label: "Singapore", hint: "UTC+8" },
  { value: "Asia/Tokyo", label: "Tokyo", hint: "UTC+9" },
  { value: "Europe/London", label: "London", hint: "UTC+0" },
  { value: "America/New_York", label: "New York", hint: "UTC-5" },
  { value: "Australia/Sydney", label: "Sydney", hint: "UTC+10" },
];
const tags = ref(["go", "vue"]);
const day = ref("2027-01-15");
const publishAt = ref("2027-01-15T09:30");
const opens = ref("08:30");
const rollout = ref(40);
</script>

<template>
  <UiCard
    :title="t('components.pickers.title')"
    :description="t('components.pickers.description')"
  >
    <div class="showcase-stack">
      <UiField
        id="showcase-zone"
        :label="t('components.pickers.zone')"
      >
        <UiCombobox
          id="showcase-zone"
          v-model="zone"
          :options="zones"
          :placeholder="t('components.pickers.zone_placeholder')"
        />
      </UiField>
      <UiField
        id="showcase-tags"
        :label="t('components.pickers.tags')"
        :hint="t('components.pickers.tags_hint')"
      >
        <UiTagsInput
          id="showcase-tags"
          v-model="tags"
          :placeholder="t('components.pickers.tags_placeholder')"
        />
      </UiField>
      <UiField
        id="showcase-day"
        :label="t('components.pickers.day')"
      >
        <UiDatePicker
          id="showcase-day"
          v-model="day"
        />
      </UiField>
      <UiField
        id="showcase-publish-at"
        :label="t('components.pickers.publish_at')"
        :hint="t('components.pickers.publish_at_hint')"
      >
        <UiDateTimePicker
          id="showcase-publish-at"
          v-model="publishAt"
          clearable
        />
      </UiField>
      <UiField
        id="showcase-opens"
        :label="t('components.pickers.opens')"
      >
        <UiTimeInput
          id="showcase-opens"
          v-model="opens"
          :label="t('components.pickers.opens')"
          :minute-step="15"
        />
      </UiField>
      <div class="showcase-range">
        <span aria-hidden="true">{{ t("components.pickers.rollout") }}</span><UiSlider
          v-model="rollout"
          :label="t('components.pickers.rollout')"
          :step="5"
          unit="%"
        />
      </div>
    </div>
  </UiCard>
</template>

<style scoped>
.showcase-stack { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-4); }
.showcase-range { font-size: var(--text-sm); font-weight: 600; }
</style>
