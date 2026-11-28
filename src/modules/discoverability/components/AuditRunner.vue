<script setup lang="ts">
import { ref, watch } from "vue";

import { useI18n } from "@/i18n/i18n";
import UiButton from "@/shared/components/ui/UiButton.vue";
import UiInput from "@/shared/components/ui/UiInput.vue";
import UiSelect from "@/shared/components/ui/UiSelect.vue";

/** Pick a page or post and check it against the SEO rules. Without a content list, its ID can be pasted. */
const props = withDefaults(defineProps<{
  content?: readonly { content_id: string; title: string; path: string }[];
  initialContent?: string;
  busy?: boolean;
}>(), { content: () => [], initialContent: "", busy: false });

const emit = defineEmits<{ run: [contentID: string] }>();

const { t } = useI18n();
const contentID = ref(props.initialContent);

watch(() => props.initialContent, (value) => {
  if (!contentID.value) contentID.value = value;
});
</script>

<template>
  <div class="audit-runner">
    <label class="field">
      {{ t("seo.audit.content") }}
      <UiSelect
        v-if="content.length > 0"
        v-model="contentID"
        name="audit_content"
      >
        <option
          value=""
          disabled
        >
          {{ t("seo.audit.choose") }}
        </option>
        <option
          v-for="item in content"
          :key="item.content_id"
          :value="item.content_id"
        >
          {{ item.title }} ({{ item.path }})
        </option>
      </UiSelect>
      <UiInput
        v-else
        v-model.trim="contentID"
        name="audit_content"
        autocomplete="off"
      />
    </label>
    <UiButton
      variant="secondary"
      type="button"
      :loading="busy"
      :loading-label="t('seo.audit.running')"
      :disabled="!contentID"
      :aria-label="t('seo.audit.run')"
      @click="emit('run', String(contentID))"
    >
      {{ t("seo.audit.run") }}
    </UiButton>
  </div>
</template>

<style scoped>
.audit-runner {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: end;
  gap: var(--space-3);
}

@media (max-width: 40rem) {
  .audit-runner {
    grid-template-columns: 1fr;
  }
}
</style>
