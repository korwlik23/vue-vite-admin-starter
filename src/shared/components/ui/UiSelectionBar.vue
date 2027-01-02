<script setup lang="ts">
import { useI18n } from "@/i18n/i18n";
import UiButton from "@/shared/components/ui/UiButton.vue";

/** What can be done with the ticked rows. Hidden while nothing is ticked. */
defineProps<{ count: number }>();
defineEmits<{ clear: [] }>();
const { t } = useI18n();
</script>

<template>
  <div
    v-if="count > 0"
    class="ui-selection-bar"
    role="region"
    :aria-label="t('ui.selection')"
  >
    <strong role="status">{{ t("ui.selected", { count }) }}</strong>
    <div class="ui-selection-bar__actions">
      <slot /><UiButton
        variant="ghost"
        size="sm"
        @click="$emit('clear')"
      >
        {{ t("ui.clear_selection") }}
      </UiButton>
    </div>
  </div>
</template>

<style scoped>
.ui-selection-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2) var(--space-4); padding: var(--space-2) var(--space-2) var(--space-2) var(--space-4); border-radius: var(--radius-lg); background: var(--color-action-soft); }
.ui-selection-bar strong { font-size: 0.9375rem; font-weight: 600; }
.ui-selection-bar__actions { display: flex; flex-wrap: wrap; gap: var(--space-2); }
</style>
