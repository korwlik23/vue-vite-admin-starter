<script setup lang="ts">
import { computed, ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import { UiButton, UiCard, UiSheet, type UiSheetAction } from "@/shared/components/ui";

/** Action sheet with normal, destructive and disabled choices. */
const { t } = useI18n();
const open = ref(false);
const chosen = ref("");
const actions = computed<UiSheetAction[]>(() => [
  { id: "default", label: t("components.sheet.default") },
  { id: "hide", label: t("components.sheet.hide") },
  { id: "remove", label: t("components.sheet.remove"), destructive: true },
  { id: "locked", label: t("components.sheet.locked"), destructive: true, disabled: true },
]);
const chosenLabel = computed(() => actions.value.find((action) => action.id === chosen.value)?.label ?? "");
</script>

<template>
  <UiCard
    :title="t('components.sheet.title')"
    :description="t('components.sheet.description')"
  >
    <div class="showcase-stack">
      <div>
        <UiButton
          variant="secondary"
          @click="open = true"
        >
          {{ t("components.sheet.open") }}
        </UiButton>
      </div>
      <p
        class="showcase-label"
        aria-live="polite"
      >
        {{ chosenLabel ? t("components.sheet.chosen", { value: chosenLabel }) : t("components.sheet.none") }}
      </p>
    </div>
    <UiSheet
      :open="open"
      :title="t('components.sheet.heading')"
      :message="t('components.sheet.message')"
      :actions="actions"
      :cancel-label="t('components.sheet.cancel')"
      @select="chosen = $event"
      @close="open = false"
    />
  </UiCard>
</template>

<style scoped>
.showcase-stack { display: grid; gap: var(--space-3); }
.showcase-label { margin: 0; color: var(--color-text-muted); font-size: var(--text-sm); }
</style>
