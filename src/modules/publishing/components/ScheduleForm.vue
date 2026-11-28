<script setup lang="ts">
import { useI18n } from "@/i18n/i18n";
import type { PublishingContentListItem } from "@/modules/publishing/api/content.client";
import UiButton from "@/shared/components/ui/UiButton.vue";
import UiInput from "@/shared/components/ui/UiInput.vue";
import UiSelect from "@/shared/components/ui/UiSelect.vue";

export interface ScheduleDraft {
  translation_id: string;
  publish_at: string;
  unpublish_at: string;
}

/** Pick a translation already marked "scheduled" and when it goes live (and optionally when it comes down). */
const props = withDefaults(defineProps<{
  modelValue: ScheduleDraft;
  content?: readonly PublishingContentListItem[];
  disabled?: boolean;
}>(), { content: () => [], disabled: false });

const emit = defineEmits<{
  "update:modelValue": [value: ScheduleDraft];
  submit: [];
}>();

const { t } = useI18n();

function update(field: keyof ScheduleDraft, value: string | number): void {
  emit("update:modelValue", { ...props.modelValue, [field]: String(value) });
}
</script>

<template>
  <form
    class="schedule-form"
    :aria-label="t('publishing.schedules.form_title')"
    @submit.prevent="emit('submit')"
  >
    <h2>{{ t("publishing.schedules.form_title") }}</h2>
    <div class="field-grid">
      <label class="field">
        {{ t("publishing.schedules.content") }}
        <UiSelect
          name="translation_id"
          :model-value="modelValue.translation_id"
          :disabled="content.length === 0"
          required
          @update:model-value="update('translation_id', $event)"
        >
          <option
            value=""
            disabled
          >
            {{ content.length === 0 ? t("publishing.schedules.none_ready") : t("publishing.schedules.choose") }}
          </option>
          <option
            v-for="item in content"
            :key="item.translation_id"
            :value="item.translation_id"
          >
            {{ item.title }} ({{ item.path }})
          </option>
        </UiSelect>
        <span class="field-hint">{{ t("publishing.schedules.content_hint") }}</span>
      </label>
      <label class="field">
        {{ t("publishing.schedules.publish_at") }}
        <UiInput
          name="publish_at"
          type="datetime-local"
          :model-value="modelValue.publish_at"
          required
          @update:model-value="update('publish_at', $event)"
        />
      </label>
      <label class="field">
        {{ t("publishing.schedules.unpublish_at") }}
        <UiInput
          name="unpublish_at"
          type="datetime-local"
          :model-value="modelValue.unpublish_at"
          @update:model-value="update('unpublish_at', $event)"
        />
        <span class="field-hint">{{ t("publishing.schedules.optional") }}</span>
      </label>
    </div>
    <div>
      <UiButton
        :loading="disabled"
        :loading-label="t('common.actions.saving')"
        type="submit"
        :disabled="disabled || content.length === 0"
      >
        {{ t("publishing.schedules.create") }}
      </UiButton>
    </div>
  </form>
</template>

<style scoped>
.schedule-form {
  display: grid;
  gap: var(--space-4);
  padding: var(--space-5);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
}

.schedule-form h2 {
  margin: 0;
  font-size: var(--text-md);
}
</style>
