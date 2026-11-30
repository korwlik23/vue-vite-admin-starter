<script setup lang="ts">
import { useI18n } from "@/i18n/i18n";
import ShowcaseButtons from "@/modules/operations/components/showcase/ShowcaseButtons.vue";
import ShowcaseForms from "@/modules/operations/components/showcase/ShowcaseForms.vue";
import ShowcaseLists from "@/modules/operations/components/showcase/ShowcaseLists.vue";
import ShowcaseNavigation from "@/modules/operations/components/showcase/ShowcaseNavigation.vue";
import ShowcaseSelection from "@/modules/operations/components/showcase/ShowcaseSelection.vue";
import ShowcaseSheet from "@/modules/operations/components/showcase/ShowcaseSheet.vue";
import ShowcaseStates from "@/modules/operations/components/showcase/ShowcaseStates.vue";
import ShowcaseStatus from "@/modules/operations/components/showcase/ShowcaseStatus.vue";
import ShowcaseTable from "@/modules/operations/components/showcase/ShowcaseTable.vue";
import { UiPage, UiPageHeader } from "@/shared/components/ui";

/** Every shared admin component on one page, desktop and iOS-style compact layouts alike. */
const { t } = useI18n();
</script>

<template>
  <UiPage>
    <UiPageHeader
      :title="t('components.title')"
      :description="t('components.summary')"
    />
    <section
      class="showcase"
      :aria-label="t('components.examples')"
    >
      <div class="showcase-grid">
        <ShowcaseButtons />
        <ShowcaseSelection />
        <ShowcaseStatus />
        <ShowcaseLists />
        <ShowcaseSheet />
        <ShowcaseNavigation />
      </div>
      <ShowcaseForms />
      <ShowcaseTable />
      <div class="showcase-grid">
        <ShowcaseStates />
      </div>
    </section>
  </UiPage>
</template>

<style scoped>
/* Two balanced columns: short cards stack under each other instead of leaving gaps. */
.showcase-grid { column-count: 2; column-gap: var(--space-4); }
.showcase :deep(.ui-card) { break-inside: avoid; margin-bottom: var(--space-4); }
@media (max-width: 48rem) {
  .showcase-grid { column-count: 1; }
}
</style>
