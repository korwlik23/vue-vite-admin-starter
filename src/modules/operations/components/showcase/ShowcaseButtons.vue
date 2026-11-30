<script setup lang="ts">
import { ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import { UiButton, UiCard, UiInput, UiToolbar } from "@/shared/components/ui";
import UiButtonLink from "@/shared/components/ui/UiButtonLink.vue";

/** Buttons, button-styled links and the toolbar that groups them. */
const { t } = useI18n();
const search = ref("");
</script>

<template>
  <UiCard
    :title="t('components.buttons.title')"
    :description="t('components.buttons.description')"
  >
    <div class="showcase-stack">
      <div class="showcase-row">
        <UiButton>{{ t("components.buttons.primary") }}</UiButton>
        <UiButton variant="secondary">
          {{ t("components.buttons.secondary") }}
        </UiButton>
        <UiButton variant="ghost">
          {{ t("components.buttons.ghost") }}
        </UiButton>
        <UiButton variant="danger">
          {{ t("components.buttons.danger") }}
        </UiButton>
        <UiButton
          loading
          :loading-label="t('components.buttons.saving')"
        >
          {{ t("components.buttons.loading") }}
        </UiButton>
        <UiButton disabled>
          {{ t("components.buttons.disabled") }}
        </UiButton>
      </div>
      <div class="showcase-row">
        <UiButton
          size="sm"
          variant="secondary"
        >
          {{ t("components.buttons.small") }}
        </UiButton>
        <UiButton variant="secondary">
          {{ t("components.buttons.medium") }}
        </UiButton>
        <UiButton
          size="lg"
          variant="secondary"
        >
          {{ t("components.buttons.large") }}
        </UiButton>
      </div>
      <p class="showcase-label">
        {{ t("components.buttons.links") }}
      </p>
      <div class="showcase-row">
        <UiButtonLink to="/operations/modules">
          {{ t("components.buttons.link_primary") }}
        </UiButtonLink>
        <UiButtonLink
          to="/operations/jobs"
          variant="secondary"
        >
          {{ t("components.buttons.link_secondary") }}
        </UiButtonLink>
      </div>
      <p class="showcase-label">
        {{ t("components.buttons.toolbar") }}
      </p>
      <UiToolbar :aria-label="t('components.buttons.toolbar')">
        <UiInput
          v-model="search"
          :aria-label="t('components.buttons.toolbar_search')"
          :placeholder="t('components.buttons.toolbar_search')"
        />
        <UiButton size="sm">
          {{ t("components.buttons.toolbar_apply") }}
        </UiButton>
        <UiButton
          size="sm"
          variant="ghost"
          @click="search = ''"
        >
          {{ t("components.buttons.toolbar_reset") }}
        </UiButton>
      </UiToolbar>
    </div>
  </UiCard>
</template>

<style scoped>
.showcase-stack { display: grid; gap: var(--space-3); }
.showcase-row { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3); }
.showcase-label { margin: var(--space-2) 0 0; color: var(--color-text-muted); font-size: var(--text-sm); }
</style>
