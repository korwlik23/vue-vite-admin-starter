<script setup lang="ts">
import { useI18n } from "@/i18n/i18n";
import type { PublishingContentListItem } from "@/modules/publishing/api/content.client";
import { contentEditPath, contentStatusVariant } from "@/modules/publishing/content-status";
import { UiBadge, UiListGroup, UiListRow } from "@/shared/components/ui";

/** Phone and tablet version of the content table: tap a page to edit it. History is linked from the editor. */
defineProps<{ items: readonly PublishingContentListItem[]; locale: string }>();

const { t } = useI18n();
</script>

<template>
  <UiListGroup :label="t('publishing.list.title')">
    <UiListRow
      v-for="item in items"
      :key="item.content_id"
      :to="contentEditPath(item, locale)"
      :title="item.title"
      :subtitle="`${item.path} · ${t(`publishing.kind.${item.kind}`)} · v${item.content_version}`"
    >
      <template #trailing>
        <UiBadge :variant="contentStatusVariant(item.translation_status)">
          {{ t(`publishing.status.${item.translation_status}`) }}
        </UiBadge>
      </template>
    </UiListRow>
  </UiListGroup>
</template>
