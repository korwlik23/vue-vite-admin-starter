<script setup lang="ts">
import { useI18n } from "@/i18n/i18n";
import type { ContentMutation } from "@/modules/publishing/schemas/content.schema";
import UiInput from "@/shared/components/ui/UiInput.vue";
import UiSelect from "@/shared/components/ui/UiSelect.vue";
import UiTextarea from "@/shared/components/ui/UiTextarea.vue";

/** Search and answer-engine metadata. Collapsed by default: most edits never touch it. */
defineProps<{
  seo: NonNullable<ContentMutation["seo"]>;
  geo: NonNullable<ContentMutation["geo"]>;
  aeo: NonNullable<ContentMutation["aeo"]>;
}>();

const emit = defineEmits<{
  "update:seo": [value: NonNullable<ContentMutation["seo"]>];
  "update:geo": [value: NonNullable<ContentMutation["geo"]>];
  "update:aeo": [value: NonNullable<ContentMutation["aeo"]>];
}>();

const { t } = useI18n();
const robotsOptions = ["index,follow", "noindex,follow", "index,nofollow", "noindex,nofollow"];
</script>

<template>
  <details class="metadata">
    <summary>
      <span>{{ t("publishing.form.metadata") }}</span>
      <span class="field-hint">{{ t("publishing.form.metadata_hint") }}</span>
    </summary>
    <div class="metadata__body">
      <div class="field-grid">
        <label class="field">
          {{ t("publishing.field.seo_title") }}
          <UiInput
            :model-value="seo.title"
            name="seo_title"
            @update:model-value="emit('update:seo', { ...seo, title: $event })"
          />
        </label>
        <label class="field">
          {{ t("publishing.field.robots") }}
          <UiSelect
            :model-value="seo.robots"
            name="robots"
            @update:model-value="emit('update:seo', { ...seo, robots: String($event) })"
          >
            <option
              v-for="option in robotsOptions"
              :key="option"
              :value="option"
            >
              {{ option }}
            </option>
          </UiSelect>
        </label>
      </div>
      <label class="field">
        {{ t("publishing.field.seo_description") }}
        <UiTextarea
          :model-value="seo.description"
          name="seo_description"
          :rows="2"
          @update:model-value="emit('update:seo', { ...seo, description: $event })"
        />
      </label>
      <label class="field">
        {{ t("publishing.field.canonical_url") }}
        <UiInput
          :model-value="seo.canonical_url"
          name="canonical_url"
          type="url"
          placeholder="https://example.com/about-us"
          @update:model-value="emit('update:seo', { ...seo, canonical_url: $event })"
        />
      </label>
      <div class="field-grid">
        <label class="field">
          {{ t("publishing.field.region") }}
          <UiInput
            :model-value="geo.region"
            name="geo_region"
            @update:model-value="emit('update:geo', { ...geo, region: $event })"
          />
        </label>
        <label class="field">
          {{ t("publishing.field.locality") }}
          <UiInput
            :model-value="geo.locality"
            name="geo_locality"
            @update:model-value="emit('update:geo', { ...geo, locality: $event })"
          />
        </label>
      </div>
      <label class="field">
        {{ t("publishing.field.question") }}
        <UiInput
          :model-value="aeo.question"
          name="aeo_question"
          @update:model-value="emit('update:aeo', { ...aeo, question: $event })"
        />
      </label>
      <label class="field">
        {{ t("publishing.field.answer") }}
        <UiTextarea
          :model-value="aeo.answer"
          name="aeo_answer"
          :rows="3"
          @update:model-value="emit('update:aeo', { ...aeo, answer: $event })"
        />
      </label>
    </div>
  </details>
</template>

<style scoped>
.metadata {
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
}

.metadata summary {
  display: grid;
  gap: var(--space-1);
  padding: var(--space-3) var(--space-4);
  cursor: pointer;
  font-weight: 700;
}

.metadata__body {
  display: grid;
  gap: var(--space-4);
  padding: var(--space-4);
  border-top: 1px solid var(--color-border);
}
</style>
