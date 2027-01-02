<script setup lang="ts">
import { computed, ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import { UiAccordion, UiButton, UiCard, UiStepper } from "@/shared/components/ui";

/** A task in a fixed order, and answers that open in place. */
const { t } = useI18n();
const current = ref(1);
const steps = computed(() => ["write", "check", "publish"].map((step) => ({ title: t(`components.steps.${step}`), description: t(`components.steps.${step}_text`) })));
const questions = computed(() => ["undo", "who"].map((id) => ({ id, title: t(`components.steps.${id}`), text: t(`components.steps.${id}_text`) })));
</script>

<template>
  <UiCard
    :title="t('components.steps.title')"
    :description="t('components.steps.description')"
  >
    <div class="showcase-stack">
      <UiStepper
        :steps="steps"
        :current="current"
        :label="t('components.steps.label')"
      />
      <div class="showcase-row">
        <UiButton
          variant="secondary"
          size="sm"
          :disabled="current === 0"
          @click="current -= 1"
        >
          {{ t("components.steps.back") }}
        </UiButton>
        <UiButton
          size="sm"
          :disabled="current === steps.length"
          @click="current += 1"
        >
          {{ t("components.steps.next") }}
        </UiButton>
      </div>
      <UiAccordion
        :items="questions"
        open-id="undo"
        single
      />
    </div>
  </UiCard>
</template>

<style scoped>
.showcase-stack { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-5); }
.showcase-row { display: flex; gap: var(--space-2); }
</style>
