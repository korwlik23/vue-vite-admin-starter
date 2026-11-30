<script setup lang="ts">
import { computed, ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import { UiCard, UiCheckbox, UiListGroup, UiListRow, UiRadio, UiSegmented, UiSwitch } from "@/shared/components/ui";

type Status = "all" | "active" | "disabled";

/** Checkbox, radio, switch and segmented control, each wired to live state. */
const { t } = useI18n();
const preview = ref(true);
const density = ref("comfortable");
const email = ref(true);
const maintenance = ref(false);
const status = ref<Status>("all");
const statuses = computed(() => [
  { value: "all" as const, label: t("components.selection.all") },
  { value: "active" as const, label: t("components.selection.active") },
  { value: "disabled" as const, label: t("components.selection.disabled") },
]);
const statusLabel = computed(() => statuses.value.find((option) => option.value === status.value)?.label ?? "");
</script>

<template>
  <UiCard
    :title="t('components.selection.title')"
    :description="t('components.selection.description')"
  >
    <div class="showcase-stack">
      <UiCheckbox v-model="preview">
        {{ t("components.selection.preview") }}
      </UiCheckbox>
      <div class="showcase-row">
        <UiRadio
          v-model="density"
          value="comfortable"
          name="showcase-density"
        >
          {{ t("components.selection.comfortable") }}
        </UiRadio>
        <UiRadio
          v-model="density"
          value="compact"
          name="showcase-density"
        >
          {{ t("components.selection.compact") }}
        </UiRadio>
      </div>
      <UiListGroup :label="t('components.selection.switch')">
        <UiListRow :title="t('components.selection.switch')">
          <template #trailing>
            <UiSwitch
              v-model="email"
              :label="t('components.selection.switch')"
            />
          </template>
        </UiListRow>
        <UiListRow :title="t('components.selection.switch_off')">
          <template #trailing>
            <UiSwitch
              v-model="maintenance"
              :label="t('components.selection.switch_off')"
            />
          </template>
        </UiListRow>
        <UiListRow :title="t('components.selection.switch_locked')">
          <template #trailing>
            <UiSwitch
              :model-value="true"
              disabled
              :label="t('components.selection.switch_locked')"
            />
          </template>
        </UiListRow>
      </UiListGroup>
      <UiSegmented
        v-model="status"
        :options="statuses"
        :label="t('components.selection.segmented')"
        name="showcase-status"
      />
      <p
        class="showcase-label"
        aria-live="polite"
      >
        {{ t("components.selection.chosen", { value: statusLabel }) }}
      </p>
    </div>
  </UiCard>
</template>

<style scoped>
.showcase-stack { display: grid; gap: var(--space-3); }
.showcase-row { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3); }
.showcase-label { margin: 0; color: var(--color-text-muted); font-size: var(--text-sm); }
</style>
