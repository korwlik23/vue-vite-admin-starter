<script setup lang="ts">
import { Bell, Globe, UserRound } from "@lucide/vue";
import { ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import { UiBadge, UiCard, UiListGroup, UiListRow } from "@/shared/components/ui";

/** iOS inset grouped list: link, value, badge, button, destructive and disabled rows. */
const { t } = useI18n();
const last = ref("");
</script>

<template>
  <UiCard
    :title="t('components.lists.title')"
    :description="t('components.lists.description')"
  >
    <div class="showcase-stack">
      <UiListGroup
        :header="t('components.lists.group')"
        :footer="t('components.lists.footer')"
      >
        <UiListRow
          :title="t('components.lists.profile')"
          :subtitle="t('components.lists.profile_sub')"
          to="/profile"
        >
          <template #leading>
            <UserRound
              class="showcase-icon"
              :size="20"
              aria-hidden="true"
            />
          </template>
        </UiListRow>
        <UiListRow
          :title="t('components.lists.language')"
          :value="t('components.lists.language_value')"
          to="/localization/locales"
        >
          <template #leading>
            <Globe
              class="showcase-icon"
              :size="20"
              aria-hidden="true"
            />
          </template>
        </UiListRow>
        <UiListRow
          :title="t('components.lists.notifications')"
          to="/notifications"
        >
          <template #leading>
            <Bell
              class="showcase-icon"
              :size="20"
              aria-hidden="true"
            />
          </template>
          <template #trailing>
            <UiBadge variant="danger">
              3
            </UiBadge>
          </template>
        </UiListRow>
      </UiListGroup>

      <UiListGroup :header="t('components.lists.actions')">
        <UiListRow
          button
          :title="t('components.lists.sessions')"
          @select="last = t('components.lists.sessions')"
        />
        <UiListRow
          button
          destructive
          :chevron="false"
          :title="t('components.lists.delete')"
          @select="last = t('components.lists.delete')"
        />
        <UiListRow
          button
          disabled
          :title="t('components.lists.locked')"
          :subtitle="t('components.lists.locked_sub')"
        />
      </UiListGroup>
      <p
        v-if="last"
        class="showcase-label"
        aria-live="polite"
      >
        {{ t("components.lists.chosen", { value: last }) }}
      </p>
    </div>
  </UiCard>
</template>

<style scoped>
.showcase-stack { display: grid; gap: var(--space-4); }
.showcase-icon { color: var(--color-action); }
.showcase-label { margin: 0; color: var(--color-text-muted); font-size: var(--text-sm); }
</style>
