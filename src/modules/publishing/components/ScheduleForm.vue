<script setup lang="ts">
import { computed, ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import type { PublishingContentListItem } from "@/modules/publishing/api/content.client";
import UiButton from "@/shared/components/ui/UiButton.vue";
import UiDateTimePicker from "@/shared/components/ui/UiDateTimePicker.vue";
import UiField from "@/shared/components/ui/UiField.vue";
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
const submitted = ref(false);
const missingTime = computed(() => submitted.value && !props.modelValue.publish_at);

function submit(): void {
  submitted.value = !props.modelValue.publish_at;
  if (!submitted.value) emit("submit");
}

function update(field: keyof ScheduleDraft, value: string | number): void {
  emit("update:modelValue", { ...props.modelValue, [field]: String(value) });
}
</script>

<template>
  <form
    class="schedule-form"
    :aria-label="t('publishing.schedules.form_title')"
    @submit.prevent="submit"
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
      <UiField
        id="schedule-publish-at"
        :label="t('publishing.schedules.publish_at')"
        :error="missingTime ? t('publishing.schedules.publish_at_required') : undefined"
        required
      >
        <UiDateTimePicker
          id="schedule-publish-at"
          :model-value="modelValue.publish_at"
          :minute-step="1"
          :invalid="missingTime"
          @update:model-value="update('publish_at', $event)"
        />
      </UiField>
      <UiField
        id="schedule-unpublish-at"
        :label="t('publishing.schedules.unpublish_at')"
        :hint="t('publishing.schedules.optional')"
      >
        <UiDateTimePicker
          id="schedule-unpublish-at"
          :model-value="modelValue.unpublish_at"
          :minute-step="1"
          clearable
          @update:model-value="update('unpublish_at', $event)"
        />
      </UiField>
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
