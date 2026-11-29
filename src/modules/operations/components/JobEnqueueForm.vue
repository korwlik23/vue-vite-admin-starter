<script setup lang="ts">
import { ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import { UiButton, UiCard, UiField, UiInput, UiTextarea } from "@/shared/components/ui";

const props = defineProps<{ busy: boolean; submit: (name: string, payload: string) => Promise<boolean> }>();

const { t } = useI18n();
const name = ref("");
const payload = ref("{}");

async function onSubmit(): Promise<void> {
  if (await props.submit(name.value, payload.value)) {
    name.value = "";
    payload.value = "{}";
  }
}
</script>

<template>
  <UiCard
    :title="t('jobs.enqueue.title')"
    :description="t('jobs.enqueue.description')"
  >
    <form
      class="enqueue-form"
      :aria-label="t('jobs.enqueue.label')"
      @submit.prevent="onSubmit"
    >
      <UiField
        id="job-name"
        :label="t('jobs.field.name')"
        required
      >
        <UiInput
          id="job-name"
          v-model="name"
          class="mono"
          autocomplete="off"
          placeholder="media.cleanup"
          required
        />
      </UiField>
      <UiField
        id="job-payload"
        :label="t('jobs.field.payload')"
        :hint="t('jobs.field.payload_hint')"
      >
        <UiTextarea
          id="job-payload"
          v-model="payload"
          class="mono"
          :rows="3"
          spellcheck="false"
        />
      </UiField>
      <div>
        <UiButton
          type="submit"
          variant="secondary"
          :loading="busy"
          :loading-label="t('jobs.enqueue.submit')"
          :disabled="!name.trim()"
        >
          {{ t("jobs.enqueue.submit") }}
        </UiButton>
      </div>
    </form>
  </UiCard>
</template>

<style scoped>
.enqueue-form { display: grid; gap: var(--space-4); }
</style>
