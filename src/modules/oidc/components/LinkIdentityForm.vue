<script setup lang="ts">
import { ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import type { OIDCLinkRequest } from "@/modules/oidc/api/links.client";
import type { OIDCProvider } from "@/modules/oidc/api/sign-in.client";
import { UiButton, UiField, UiInput, UiSelect } from "@/shared/components/ui";

const props = defineProps<{ providers: readonly OIDCProvider[]; busy: boolean }>();
const emit = defineEmits<{ link: [request: OIDCLinkRequest] }>();

const { t } = useI18n();
const provider = ref(props.providers[0]?.id ?? "");
const subject = ref("");

function submit(): void {
  if (subject.value.trim() && !props.busy) emit("link", { provider: provider.value, subject: subject.value.trim() });
}
</script>

<template>
  <form
    class="link-form"
    :aria-label="t('oidc.links.add')"
    @submit.prevent="submit"
  >
    <UiField
      id="link-provider"
      :label="t('oidc.links.provider')"
    >
      <UiSelect
        id="link-provider"
        v-model="provider"
        name="provider"
      >
        <option
          v-for="item in providers"
          :key="item.id"
          :value="item.id"
        >
          {{ item.name }}
        </option>
      </UiSelect>
    </UiField>
    <UiField
      id="link-subject"
      :label="t('oidc.links.subject')"
      :hint="t('oidc.links.subject_hint')"
      required
    >
      <UiInput
        id="link-subject"
        v-model="subject"
        name="subject"
        autocomplete="off"
        maxlength="255"
      />
    </UiField>
    <div>
      <UiButton
        type="submit"
        :loading="busy"
        :loading-label="t('common.actions.saving')"
        :disabled="!subject.trim()"
      >
        {{ t("oidc.links.submit") }}
      </UiButton>
    </div>
  </form>
</template>

<style scoped>
.link-form {
  display: grid;
  gap: var(--space-4);
}
</style>
