<script setup lang="ts">
import { reactive, ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import UiButton from "@/shared/components/ui/UiButton.vue";
import UiField from "@/shared/components/ui/UiField.vue";
import UiInput from "@/shared/components/ui/UiInput.vue";
import UiPasswordInput from "@/shared/components/ui/UiPasswordInput.vue";

const props = defineProps<{
  onSubmit: (credentials: {
    email: string;
    password: string;
  }) => Promise<unknown> | unknown;
}>();

const { t } = useI18n();
const email = ref("");
const password = ref("");
const pending = ref(false);
const errors = reactive<{ email?: string; password?: string; form?: string }>({});

async function submit(): Promise<void> {
  if (pending.value) {
    return;
  }
  clearErrors();
  if (!email.value.trim()) {
    errors.email = t("auth.login.email_required");
  } else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.value)) {
    errors.email = t("auth.login.email_invalid");
  }
  if (!password.value) {
    errors.password = t("auth.login.password_required");
  }
  if (errors.email || errors.password) {
    errors.form = t("auth.login.review");
    return;
  }
  pending.value = true;
  try {
    await props.onSubmit({
      email: email.value.trim(),
      password: password.value,
    });
  } catch {
    errors.form = t("auth.login.failed");
  } finally {
    pending.value = false;
  }
}

function clearErrors(): void {
  delete errors.email;
  delete errors.password;
  delete errors.form;
}
</script>

<template>
  <form
    class="login-form"
    novalidate
    :aria-busy="pending"
    @submit.prevent="submit"
  >
    <div
      v-if="errors.form"
      class="login-form__alert"
      role="alert"
    >
      {{ errors.form }}
    </div>

    <UiField
      id="login-email"
      :label="t('auth.login.email')"
      :error="errors.email"
      required
    >
      <UiInput
        id="login-email"
        v-model="email"
        name="email"
        type="email"
        autocomplete="username"
        autofocus
        :invalid="Boolean(errors.email)"
        :aria-describedby="errors.email ? 'login-email-error' : undefined"
      />
    </UiField>

    <UiField
      id="login-password"
      :label="t('auth.login.password')"
      :error="errors.password"
      required
    >
      <UiPasswordInput
        id="login-password"
        v-model="password"
        name="password"
        autocomplete="current-password"
        :invalid="Boolean(errors.password)"
        :aria-describedby="errors.password ? 'login-password-error' : undefined"
      />
    </UiField>

    <UiButton
      type="submit"
      size="lg"
      :loading="pending"
      :loading-label="t('auth.login.submitting')"
    >
      {{ t("auth.login.submit") }}
    </UiButton>
  </form>
</template>

<style scoped>
.login-form {
  display: grid;
  gap: var(--space-4);
}

.login-form__alert {
  padding: var(--space-3) var(--space-4);
  border: 1px solid var(--color-danger);
  border-radius: var(--radius-md);
  color: var(--color-danger);
  background: var(--color-danger-soft);
  font-size: var(--text-sm);
}
</style>
