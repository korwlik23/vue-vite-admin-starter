<script setup lang="ts">
import { reactive, watch } from "vue";

import { useI18n } from "@/i18n/i18n";
import type { SEODefaults, SEOUpdateRequest } from "@/modules/discoverability/api/settings.client";
import UiButton from "@/shared/components/ui/UiButton.vue";
import UiInput from "@/shared/components/ui/UiInput.vue";
import UiSelect from "@/shared/components/ui/UiSelect.vue";
import UiTextarea from "@/shared/components/ui/UiTextarea.vue";

/** Site-wide title, description and robots for one language. Pages without their own values fall back to these. */
const props = withDefaults(defineProps<{
  seo?: SEODefaults | undefined;
  busy?: boolean;
}>(), { seo: undefined, busy: false });

const emit = defineEmits<{ submit: [value: SEOUpdateRequest] }>();

const { t } = useI18n();
const robotsOptions: readonly SEOUpdateRequest["robots"][] = ["index,follow", "noindex,follow", "index,nofollow", "noindex,nofollow"];
const draft = reactive<Omit<SEOUpdateRequest, "locale_id" | "expected_version">>({ title: "", description: "", canonical_base: "", robots: "index,follow" });

watch(() => props.seo, (seo) => {
  Object.assign(draft, {
    title: seo?.title ?? "",
    description: seo?.description ?? "",
    canonical_base: seo?.canonical_base ?? "",
    robots: seo?.robots ?? "index,follow",
  });
}, { immediate: true, deep: true });

function submit(): void {
  if (!props.seo) return;
  emit("submit", { ...draft, locale_id: props.seo.locale_id, expected_version: props.seo.version });
}
</script>

<template>
  <form
    class="seo-form"
    :aria-label="t('seo.defaults.title')"
    @submit.prevent="submit"
  >
    <label class="field">
      {{ t("seo.field.title") }}
      <UiInput
        v-model.trim="draft.title"
        name="seo_title"
        required
        maxlength="160"
      />
      <span class="field-hint">{{ t("seo.defaults.title_hint") }}</span>
    </label>
    <label class="field">
      {{ t("seo.field.description") }}
      <UiTextarea
        v-model.trim="draft.description"
        name="seo_description"
        :rows="3"
        required
        maxlength="320"
      />
      <span class="field-hint">{{ t("seo.defaults.description_hint", { count: draft.description.length }) }}</span>
    </label>
    <div class="field-grid">
      <label class="field">
        {{ t("seo.field.canonical_base") }}
        <UiInput
          v-model.trim="draft.canonical_base"
          name="canonical_base"
          type="url"
          required
          placeholder="https://example.com"
        />
      </label>
      <label class="field">
        {{ t("seo.field.robots") }}
        <UiSelect
          v-model="draft.robots"
          name="robots"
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
    <div>
      <UiButton
        type="submit"
        :loading="busy"
        :loading-label="t('common.actions.saving')"
        :disabled="!seo"
      >
        {{ t("seo.defaults.save") }}
      </UiButton>
    </div>
  </form>
</template>

<style scoped>
.seo-form {
  display: grid;
  gap: var(--space-4);
}
</style>
