<script setup lang="ts">
import { ref } from "vue";
import { RouterLink } from "vue-router";

import { useI18n } from "@/i18n/i18n";
import type { AccountAccessClient } from "@/modules/identity/api/account-access.client";
import AuthLayout from "@/modules/identity/components/AuthLayout.vue";
import EmailRequestForm from "@/modules/identity/components/EmailRequestForm.vue";
import { APIError } from "@/shared/api/errors";

/** Self sign-up: the API answers the same way for new and existing addresses. */
const props = defineProps<{ accountAccess: AccountAccessClient }>();

const { t } = useI18n();
const sent = ref(false);

async function register(input: { email: string; displayName: string }): Promise<void> {
  await props.accountAccess.register({
    email: input.email,
    ...(input.displayName ? { display_name: input.displayName } : {}),
  });
  sent.value = true;
}

function failureMessage(cause: unknown): string {
  if (cause instanceof APIError && cause.status === 404) return t("auth.register.closed");
  if (cause instanceof APIError && cause.status === 429) return t("auth.account.too_many");
  return t("auth.account.failed");
}
</script>

<template>
  <AuthLayout>
    <section
      class="auth-panel"
      aria-labelledby="register-title"
    >
      <h1 id="register-title">
        {{ sent ? t("auth.account.check_email_title") : t("auth.register.title") }}
      </h1>
      <p class="auth-panel__intro">
        {{ sent ? t("auth.register.sent") : t("auth.register.intro") }}
      </p>
      <EmailRequestForm
        v-if="!sent"
        id-prefix="register"
        with-name
        :submit-label="t('auth.register.submit')"
        :submitting-label="t('auth.register.submitting')"
        :on-submit="register"
        :failure-message="failureMessage"
      />
      <p class="auth-panel__note">
        <RouterLink
          to="/login"
          class="auth-panel__link"
        >
          {{ t("auth.account.back_to_login") }}
        </RouterLink>
      </p>
    </section>
  </AuthLayout>
</template>

<style scoped src="../components/auth-panel.css"></style>
