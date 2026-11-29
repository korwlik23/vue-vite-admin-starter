<script setup lang="ts">
import { computed } from "vue";

import type { AdminNavigationGroup, AdminNavigationItem } from "@/app/navigation";
import { navigationIconTones } from "@/app/views/navigation-tones";
import { useI18n } from "@/i18n/i18n";
import { navigationIcons } from "@/shared/components/shell/nav-icons";
import { UiEmptyState, UiListGroup, UiListRow, UiPage, UiPageHeader } from "@/shared/components/ui";

/** A section's menu page on phones and tablets (Content, People, System), laid out like iOS Settings. */
const props = defineProps<{ group: AdminNavigationGroup; items: readonly AdminNavigationItem[] }>();

const { t } = useI18n();
const members = computed(() => props.items.filter((item) => item.group === props.group));
</script>

<template>
  <UiPage class="group-page">
    <UiPageHeader :title="t(`navigation.group.${group}`)" />
    <UiListGroup
      v-if="members.length > 0"
      :label="t(`navigation.group.${group}`)"
    >
      <UiListRow
        v-for="item in members"
        :key="item.id"
        :title="t(item.labelKey)"
        :to="item.href"
      >
        <template #leading>
          <span
            class="ui-list-row__icon"
            :style="{ '--list-icon-color': navigationIconTones[item.icon] }"
          >
            <component
              :is="navigationIcons[item.icon]"
              :size="18"
              :stroke-width="2"
              aria-hidden="true"
            />
          </span>
        </template>
      </UiListRow>
    </UiListGroup>
    <UiEmptyState
      v-else
      :title="t('common.forbidden.title')"
      :description="t('common.forbidden.body')"
    />
  </UiPage>
</template>

<style scoped>
.group-page { max-width: var(--content-reading); }
</style>
