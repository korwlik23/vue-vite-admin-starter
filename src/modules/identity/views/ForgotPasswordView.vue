<script setup lang="ts">
import { ref } from "vue";
import { RouterLink } from "vue-router";

import { useI18n } from "@/i18n/i18n";
import type { AccountAccessClient } from "@/modules/identity/api/account-access.client";
import AuthLayout from "@/modules/identity/components/AuthLayout.vue";
import EmailRequestForm from "@/modules/identity/components/EmailRequestForm.vue";
import { APIError } from "@/shared/api/errors";

/** Asks for a reset link; the answer never reveals whether the address has an account. */
const props = defineProps<{ accountAccess: AccountAccessClient }>();

const { t } = useI18n();
const sent = ref(false);

async function request(input: { email: string }): Promise<void> {
  await props.accountAccess.requestRecovery(input.email);
  sent.value = true;
}

function failureMessage(cause: unknown): string {
  if (cause instanceof APIError && cause.status === 429) return t("auth.account.too_many");
  return t("auth.account.failed");
}
</script>

<template>
  <AuthLayout>
    <section
      class="auth-panel"
      aria-labelledby="forgot-title"
    >
      <h1 id="forgot-title">
        {{ sent ? t("auth.account.check_email_title") : t("auth.forgot.title") }}
      </h1>
      <p class="auth-panel__intro">
        {{ sent ? t("auth.forgot.sent") : t("auth.forgot.intro") }}
      </p>
      <EmailRequestForm
        v-if="!sent"
        id-prefix="forgot"
        :submit-label="t('auth.forgot.submit')"
        :submitting-label="t('auth.forgot.submitting')"
        :on-submit="request"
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
