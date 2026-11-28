<script setup lang="ts">
import { useI18n } from "@/i18n/i18n";
import type { WorkflowRequest } from "@/modules/publishing/api/workflow.client";
import UiButton from "@/shared/components/ui/UiButton.vue";

/** Workflow buttons for one item. Publish is the primary step; the rest stay quiet. */
const props = withDefaults(defineProps<{
  actions?: readonly WorkflowRequest["action"][];
  disabled?: boolean;
  labelPrefix?: string;
}>(), {
  actions: () => ["submit_review", "approve", "publish", "schedule", "archive"],
  disabled: false,
  labelPrefix: "",
});

const emit = defineEmits<{
  action: [value: WorkflowRequest["action"]];
}>();

const { t } = useI18n();
</script>

<template>
  <div
    class="workflow-actions"
    role="group"
    :aria-label="t('publishing.workflow.label')"
  >
    <UiButton
      v-for="action in props.actions"
      :key="action"
      :variant="action === 'publish' ? 'primary' : 'secondary'"
      size="sm"
      type="button"
      :aria-label="`${t(`publishing.workflow.${action}`)} ${labelPrefix}`.trim()"
      :disabled="disabled"
      @click="emit('action', action)"
    >
      {{ t(`publishing.workflow.${action}`) }}
    </UiButton>
  </div>
</template>

<style scoped>
.workflow-actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}
</style>
