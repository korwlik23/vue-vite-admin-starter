<script setup lang="ts">
import { reactive, ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import UiButton from "@/shared/components/ui/UiButton.vue";
import UiField from "@/shared/components/ui/UiField.vue";
import UiInput from "@/shared/components/ui/UiInput.vue";

/** New password plus confirmation, used by the activation and reset links. */
const props = defineProps<{
  idPrefix: string;
  submitLabel: string;
  submittingLabel: string;
  onSubmit: (password: string) => Promise<unknown>;
  failureMessage: (cause: unknown) => string;
}>();

const minLength = 12;
const maxLength = 128;
const { t } = useI18n();
const password = ref("");
const confirmation = ref("");
const pending = ref(false);
const errors = reactive<{ password?: string; confirmation?: string; form?: string }>({});

async function submit(): Promise<void> {
  if (pending.value) return;
  delete errors.password;
  delete errors.confirmation;
  delete errors.form;
  if (password.value.length < minLength || password.value.length > maxLength) {
    errors.password = t("auth.password.length", { min: minLength, max: maxLength });
  }
  if (confirmation.value !== password.value) errors.confirmation = t("auth.password.mismatch");
  if (errors.password || errors.confirmation) return;
  pending.value = true;
  try {
    await props.onSubmit(password.value);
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
      :id="`${idPrefix}-password`"
      :label="t('auth.password.new')"
      :hint="t('auth.password.length', { min: minLength, max: maxLength })"
      :error="errors.password"
      required
    >
      <UiInput
        :id="`${idPrefix}-password`"
        v-model="password"
        name="new_password"
        type="password"
        autocomplete="new-password"
        :aria-invalid="Boolean(errors.password)"
      />
    </UiField>
    <UiField
      :id="`${idPrefix}-confirmation`"
      :label="t('auth.password.confirm')"
      :error="errors.confirmation"
      required
    >
      <UiInput
        :id="`${idPrefix}-confirmation`"
        v-model="confirmation"
        name="confirm_password"
        type="password"
        autocomplete="new-password"
        :aria-invalid="Boolean(errors.confirmation)"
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
