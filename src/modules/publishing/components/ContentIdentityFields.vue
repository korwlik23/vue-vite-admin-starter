<script setup lang="ts">
import { useI18n } from "@/i18n/i18n";
import UiInput from "@/shared/components/ui/UiInput.vue";
import UiSelect from "@/shared/components/ui/UiSelect.vue";
import UiTextarea from "@/shared/components/ui/UiTextarea.vue";

export interface ContentIdentityState {
  kind: "page" | "post";
  content_key: string;
  translation_id: string;
  locale: string;
  slug: string;
  path: string;
  title: string;
  excerpt: string;
}

/**
 * What the content is and where it lives. Kind, key and language are fixed once created,
 * so they are only editable on a new item; the translation ID is never typed by hand.
 */
defineProps<{
  modelValue: ContentIdentityState;
  mode: "create" | "edit";
  errorFor: (field: string) => string | undefined;
}>();

const emit = defineEmits<{
  "update:modelValue": [value: Partial<ContentIdentityState>];
}>();

const { t } = useI18n();

function update(field: keyof ContentIdentityState, value: string): void {
  emit("update:modelValue", { [field]: value });
}
</script>

<template>
  <fieldset class="content-section">
    <legend>{{ t("publishing.form.basics") }}</legend>
    <label class="field">
      {{ t("publishing.field.title") }}
      <UiInput
        name="title"
        :model-value="modelValue.title"
        required
        autocomplete="off"
        :invalid="Boolean(errorFor('title'))"
        @update:model-value="update('title', $event)"
      />
      <span
        v-if="errorFor('title')"
        class="field-error"
      >{{ errorFor("title") }}</span>
    </label>
    <div class="field-grid">
      <label class="field">
        {{ t("publishing.field.kind") }}
        <UiSelect
          :model-value="modelValue.kind"
          name="kind"
          :disabled="mode === 'edit'"
          @update:model-value="update('kind', String($event))"
        >
          <option value="page">{{ t("publishing.kind.page") }}</option>
          <option value="post">{{ t("publishing.kind.post") }}</option>
        </UiSelect>
      </label>
      <label class="field">
        {{ t("publishing.field.locale") }}
        <UiInput
          name="locale"
          :model-value="modelValue.locale"
          required
          :disabled="mode === 'edit'"
          autocomplete="off"
          @update:model-value="update('locale', $event)"
        />
        <span
          v-if="errorFor('locale')"
          class="field-error"
        >{{ errorFor("locale") }}</span>
      </label>
      <label class="field">
        {{ t("publishing.field.content_key") }}
        <UiInput
          name="content_key"
          :model-value="modelValue.content_key"
          :required="mode === 'create'"
          :disabled="mode === 'edit'"
          placeholder="about-us"
          autocomplete="off"
          @update:model-value="update('content_key', $event)"
        />
        <span
          v-if="errorFor('content_key')"
          class="field-error"
        >{{ errorFor("content_key") }}</span>
        <span
          v-else
          class="field-hint"
        >{{ t("publishing.form.key_hint") }}</span>
      </label>
    </div>
    <div class="field-grid">
      <label class="field">
        {{ t("publishing.field.slug") }}
        <UiInput
          name="slug"
          :model-value="modelValue.slug"
          required
          placeholder="about-us"
          @update:model-value="update('slug', $event)"
        />
        <span
          v-if="errorFor('slug')"
          class="field-error"
        >{{ errorFor("slug") }}</span>
      </label>
      <label class="field">
        {{ t("publishing.field.path") }}
        <UiInput
          name="path"
          :model-value="modelValue.path"
          required
          placeholder="/about-us"
          @update:model-value="update('path', $event)"
        />
        <span
          v-if="errorFor('path')"
          class="field-error"
        >{{ errorFor("path") }}</span>
      </label>
    </div>
    <label class="field">
      {{ t("publishing.field.excerpt") }}
      <UiTextarea
        name="excerpt"
        :model-value="modelValue.excerpt"
        :rows="3"
        @update:model-value="update('excerpt', $event)"
      />
      <span
        v-if="errorFor('excerpt')"
        class="field-error"
      >{{ errorFor("excerpt") }}</span>
      <span
        v-else
        class="field-hint"
      >{{ t("publishing.form.excerpt_hint") }}</span>
    </label>
  </fieldset>
</template>

<style scoped>
.content-section {
  display: grid;
  gap: var(--space-4);
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;
}

.content-section legend {
  margin-bottom: var(--space-3);
  padding: 0;
  font-size: var(--text-md);
  font-weight: 700;
}
</style>
