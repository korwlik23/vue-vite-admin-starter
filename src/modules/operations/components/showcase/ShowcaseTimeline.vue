<script setup lang="ts">
import { computed } from "vue";

import { useI18n } from "@/i18n/i18n";
import { UiCard, UiTimeline } from "@/shared/components/ui";

/** What happened to one record. */
const { t, formatDate } = useI18n();
const entry = (id: string, datetime: string, tone: "neutral" | "success" | "danger") => ({ id, datetime, tone, title: t(`components.timeline.${id}`), description: t(`components.timeline.${id}_text`), time: formatDate(datetime, { dateStyle: "medium", timeStyle: "short" }) });
const items = computed(() => [
  entry("published", "2027-01-02T09:00:00+07:00", "success"),
  entry("rejected", "2027-01-01T16:20:00+07:00", "danger"),
  entry("created", "2026-12-30T10:05:00+07:00", "neutral"),
]);
</script>

<template>
  <UiCard
    :title="t('components.timeline.title')"
    :description="t('components.timeline.description')"
  >
    <UiTimeline :items="items" />
  </UiCard>
</template>
