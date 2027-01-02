<script setup lang="ts">
import { EyeOff, Globe, Lock } from "@lucide/vue";
import { computed, ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import { UiCard, UiDivider, UiDropzone, UiRadioCards, UiTag } from "@/shared/components/ui";
import { useToast } from "@/shared/composables/useToast";

/** Options that need explaining, and dropping files. */
const { t } = useI18n();
const toast = useToast();
const visibility = ref<"public" | "private" | "hidden">("public");
const options = computed(() => [
  { value: "public" as const, label: t("components.choices.public"), description: t("components.choices.public_text"), icon: Globe },
  { value: "private" as const, label: t("components.choices.private"), description: t("components.choices.private_text"), icon: Lock },
  { value: "hidden" as const, label: t("components.choices.hidden"), description: t("components.choices.hidden_text"), icon: EyeOff, disabled: true },
]);
const files = ref<string[]>([]);
const add = (added: globalThis.File[]) => { files.value = [...new Set([...files.value, ...added.map((file) => file.name)])]; };
const reject = () => toast.show({ title: t("components.choices.rejected"), variant: "warning" });
</script>

<template>
  <UiCard
    :title="t('components.choices.title')"
    :description="t('components.choices.description')"
  >
    <div class="showcase-stack">
      <UiRadioCards
        v-model="visibility"
        name="showcase-visibility"
        :label="t('components.choices.visibility')"
        :options="options"
      />
      <UiDivider :label="t('components.choices.files')" />
      <UiDropzone
        id="showcase-drop"
        accept="image/*"
        multiple
        :hint="t('components.choices.drop_hint')"
        @files="add"
        @reject="reject"
      />
      <div
        v-if="files.length > 0"
        class="showcase-row"
      >
        <UiTag
          v-for="file in files"
          :key="file"
          :label="file"
          removable
          @remove="files = files.filter((name) => name !== file)"
        />
      </div>
    </div>
  </UiCard>
</template>

<style scoped>
.showcase-stack { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-5); }
.showcase-row { display: flex; flex-wrap: wrap; gap: var(--space-2); }
</style>
