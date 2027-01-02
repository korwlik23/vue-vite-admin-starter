<script setup lang="ts">
import { computed } from "vue";

import { useI18n } from "@/i18n/i18n";
import ShowcaseActions from "@/modules/operations/components/showcase/ShowcaseActions.vue";
import ShowcaseButtons from "@/modules/operations/components/showcase/ShowcaseButtons.vue";
import ShowcaseChoices from "@/modules/operations/components/showcase/ShowcaseChoices.vue";
import ShowcaseDataTable from "@/modules/operations/components/showcase/ShowcaseDataTable.vue";
import ShowcaseForms from "@/modules/operations/components/showcase/ShowcaseForms.vue";
import ShowcaseInvalid from "@/modules/operations/components/showcase/ShowcaseInvalid.vue";
import ShowcaseLists from "@/modules/operations/components/showcase/ShowcaseLists.vue";
import ShowcaseNav from "@/modules/operations/components/showcase/ShowcaseNav.vue";
import ShowcaseNavigation from "@/modules/operations/components/showcase/ShowcaseNavigation.vue";
import ShowcaseOverlays from "@/modules/operations/components/showcase/ShowcaseOverlays.vue";
import ShowcasePickers from "@/modules/operations/components/showcase/ShowcasePickers.vue";
import ShowcaseProgress from "@/modules/operations/components/showcase/ShowcaseProgress.vue";
import ShowcaseRecord from "@/modules/operations/components/showcase/ShowcaseRecord.vue";
import ShowcaseSection from "@/modules/operations/components/showcase/ShowcaseSection.vue";
import ShowcaseSelection from "@/modules/operations/components/showcase/ShowcaseSelection.vue";
import ShowcaseSheet from "@/modules/operations/components/showcase/ShowcaseSheet.vue";
import ShowcaseStates from "@/modules/operations/components/showcase/ShowcaseStates.vue";
import ShowcaseStats from "@/modules/operations/components/showcase/ShowcaseStats.vue";
import ShowcaseStatus from "@/modules/operations/components/showcase/ShowcaseStatus.vue";
import ShowcaseSteps from "@/modules/operations/components/showcase/ShowcaseSteps.vue";
import ShowcaseTable from "@/modules/operations/components/showcase/ShowcaseTable.vue";
import ShowcaseTabs from "@/modules/operations/components/showcase/ShowcaseTabs.vue";
import ShowcaseTextInputs from "@/modules/operations/components/showcase/ShowcaseTextInputs.vue";
import ShowcaseTimeline from "@/modules/operations/components/showcase/ShowcaseTimeline.vue";
import ShowcaseToasts from "@/modules/operations/components/showcase/ShowcaseToasts.vue";
import { UiPage, UiPageHeader } from "@/shared/components/ui";

/** Every shared admin component on one page, desktop and iOS-style compact layouts alike. */
const { t } = useI18n();
const sections = computed(() => ["actions", "overlays", "forms", "navigation", "data", "feedback"].map((id) => ({ id: `ui-${id}`, label: t(`components.sections.${id}`) })));
const label = (index: number) => ({ id: sections.value[index]?.id ?? "", title: sections.value[index]?.label ?? "" });
</script>

<template>
  <UiPage>
    <UiPageHeader
      :title="t('components.title')"
      :description="t('components.summary')"
    />
    <ShowcaseNav
      :label="t('components.sections.label')"
      :items="sections"
    />
    <div class="showcase">
      <ShowcaseSection v-bind="label(0)">
        <ShowcaseButtons /><ShowcaseActions />
      </ShowcaseSection>
      <ShowcaseSection v-bind="label(1)">
        <ShowcaseOverlays /><ShowcaseToasts /><ShowcaseSheet />
      </ShowcaseSection>
      <ShowcaseSection v-bind="label(2)">
        <ShowcaseTextInputs /><ShowcasePickers /><ShowcaseChoices /><ShowcaseSelection />
        <template #wide>
          <ShowcaseInvalid /><ShowcaseForms />
        </template>
      </ShowcaseSection>
      <ShowcaseSection v-bind="label(3)">
        <ShowcaseTabs /><ShowcaseNavigation /><ShowcaseSteps />
      </ShowcaseSection>
      <ShowcaseSection v-bind="label(4)">
        <ShowcaseLists /><ShowcaseRecord /><ShowcaseTimeline />
        <template #wide>
          <ShowcaseStats /><ShowcaseTable /><ShowcaseDataTable />
        </template>
      </ShowcaseSection>
      <ShowcaseSection v-bind="label(5)">
        <ShowcaseStatus /><ShowcaseProgress /><ShowcaseStates />
      </ShowcaseSection>
    </div>
  </UiPage>
</template>

<style scoped>
.showcase { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-8); }
</style>
