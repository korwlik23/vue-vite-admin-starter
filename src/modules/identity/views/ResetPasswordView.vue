<script setup lang="ts">
import { ref } from "vue";
import { RouterLink } from "vue-router";

import { useI18n } from "@/i18n/i18n";
import type { AccountAccessClient } from "@/modules/identity/api/account-access.client";
import AuthLayout from "@/modules/identity/components/AuthLayout.vue";
import NewPasswordForm from "@/modules/identity/components/NewPasswordForm.vue";
import { useLinkToken } from "@/modules/identity/composables/useLinkToken";
import { APIError } from "@/shared/api/errors";

/** Target of a password reset email; every other session of the account is signed out. */
const props = defineProps<{
  accountAccess: AccountAccessClient;
  /** Receives the CSRF token of the rotated session. */
  sessionRotated: (csrfToken: string) => void;
}>();

const { t } = useI18n();
const token = useLinkToken();
const done = ref(false);

async function reset(password: string): Promise<void> {
  props.sessionRotated(await props.accountAccess.resetPassword(token.value, password));
  done.value = true;
}

function failureMessage(cause: unknown): string {
  if (cause instanceof APIError && cause.status === 429) return t("auth.account.too_many");
  if (cause instanceof APIError && cause.status === 422) return t("auth.password.rejected");
  return t("auth.account.link_invalid");
}
</script>

<template>
  <AuthLayout>
    <section
      class="auth-panel"
      aria-labelledby="reset-title"
    >
      <h1 id="reset-title">
        {{ done ? t("auth.reset.done_title") : t("auth.reset.title") }}
      </h1>
      <p class="auth-panel__intro">
        {{ done ? t("auth.reset.done") : token ? t("auth.reset.intro") : t("auth.account.link_invalid") }}
      </p>
      <NewPasswordForm
        v-if="!done && token"
        id-prefix="reset"
        :submit-label="t('auth.reset.submit')"
        :submitting-label="t('auth.reset.submitting')"
        :on-submit="reset"
        :failure-message="failureMessage"
      />
      <p class="auth-panel__note">
        <RouterLink
          to="/login"
          class="auth-panel__link"
        >
          {{ done ? t("auth.login.submit") : t("auth.account.back_to_login") }}
        </RouterLink>
      </p>
    </section>
  </AuthLayout>
</template>

<style scoped src="../components/auth-panel.css"></style>
