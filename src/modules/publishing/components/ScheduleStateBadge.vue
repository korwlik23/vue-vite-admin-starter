<script setup lang="ts">
import { computed } from "vue";

import { useI18n } from "@/i18n/i18n";
import type { PublishingSchedule } from "@/modules/publishing/api/schedules.client";
import UiBadge from "@/shared/components/ui/UiBadge.vue";

/** After publishing, a schedule with an end time waits again: its content is live until then. */
const props = defineProps<{ schedule: PublishingSchedule }>();
const { t } = useI18n();

const label = computed(() => {
  const { phase, state } = props.schedule;
  const takedown = phase === "unpublish" && ["pending", "succeeded", "canceled"].includes(state);
  return t(`publishing.schedules.${takedown ? "takedown" : "state"}.${state}`);
});
</script>

<template>
  <UiBadge :variant="schedule.state === 'pending' ? 'info' : 'neutral'">
    {{ label }}
  </UiBadge>
</template>
