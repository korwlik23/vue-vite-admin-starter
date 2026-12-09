<script setup lang="ts">
import { reactive, ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import UiButton from "@/shared/components/ui/UiButton.vue";
import UiField from "@/shared/components/ui/UiField.vue";
import UiInput from "@/shared/components/ui/UiInput.vue";

/** Collects an email address (and, for sign up, a display name) and hands it to the caller. */
const props = defineProps<{
  idPrefix: string;
  withName?: boolean;
  submitLabel: string;
  submittingLabel: string;
  onSubmit: (input: { email: string; displayName: string }) => Promise<unknown>;
  failureMessage: (cause: unknown) => string;
}>();

const { t } = useI18n();
const email = ref("");
const displayName = ref("");
const pending = ref(false);
const errors = reactive<{ email?: string; form?: string }>({});

async function submit(): Promise<void> {
  if (pending.value) return;
  delete errors.email;
  delete errors.form;
  if (!email.value.trim()) errors.email = t("auth.login.email_required");
  else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.value.trim())) errors.email = t("auth.login.email_invalid");
  if (errors.email) return;
  pending.value = true;
  try {
    await props.onSubmit({ email: email.value.trim(), displayName: displayName.value.trim() });
  } catch (cause) {
    errors.form = props.failureMessage(cause);
  } finally {
    pending.value = false;
  }
}
</script>

<template>
  <form
    class="account-form"
    novalidate
    :aria-busy="pending"
    @submit.prevent="submit"
  >
    <div
      v-if="errors.form"
      class="account-form__alert"
      role="alert"
    >
      {{ errors.form }}
    </div>
    <UiField
      v-if="withName"
      :id="`${idPrefix}-name`"
      :label="t('auth.register.display_name')"
    >
      <UiInput
        :id="`${idPrefix}-name`"
        v-model="displayName"
        name="display_name"
        autocomplete="name"
        maxlength="128"
      />
    </UiField>
    <UiField
      :id="`${idPrefix}-email`"
      :label="t('auth.login.email')"
      :error="errors.email"
      required
    >
      <UiInput
        :id="`${idPrefix}-email`"
        v-model="email"
        name="email"
        type="email"
        autocomplete="email"
        maxlength="320"
        :aria-invalid="Boolean(errors.email)"
        :aria-describedby="errors.email ? `${idPrefix}-email-error` : undefined"
      />
    </UiField>
    <UiButton
      type="submit"
      size="lg"
      :loading="pending"
      :loading-label="submittingLabel"
    >
      {{ submitLabel }}
    </UiButton>
  </form>
</template>

<style scoped src="./account-form.css"></style>
