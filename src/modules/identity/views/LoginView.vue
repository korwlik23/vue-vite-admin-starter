<script setup lang="ts">
import { RouterLink } from "vue-router";

import { useI18n } from "@/i18n/i18n";
import AuthLayout from "@/modules/identity/components/AuthLayout.vue";
import LoginForm from "@/modules/identity/components/LoginForm.vue";
import type {
  LoginInput,
  LoginResult,
} from "@/modules/identity/types";
import type { ProviderSignIn } from "@/modules/oidc/api/sign-in.client";
import ProviderButtons from "@/modules/oidc/components/ProviderButtons.vue";
import { safeReturnPath } from "@/shared/navigation/safe-return-path";

const props = withDefaults(
  defineProps<{
    authenticated: boolean;
    returnTo?: string;
    submit: (input: LoginInput) => Promise<LoginResult>;
    navigate?: (path: string) => Promise<unknown> | unknown;
    providerSignIn?: ProviderSignIn | undefined;
  }>(),
  { returnTo: "/", navigate: async () => undefined, providerSignIn: undefined },
);

const emit = defineEmits<{
  navigate: [path: string];
}>();

const { t } = useI18n();

async function handleSubmit(input: LoginInput): Promise<void> {
  const result = await props.submit(input);
  if (result.status === "mfa_pending") {
    emit("navigate", "/mfa");
    await props.navigate?.("/mfa");
    return;
  }
  const destination = safeReturnPath(props.returnTo);
  emit("navigate", destination);
  await props.navigate?.(destination);
}
</script>

<template>
  <AuthLayout>
    <section
      v-if="!authenticated"
      class="auth-panel"
      aria-labelledby="login-title"
    >
      <h1 id="login-title">
        {{ t("auth.login.title") }}
      </h1>
      <p class="auth-panel__intro">
        {{ t("auth.login.intro") }}
      </p>
      <LoginForm :on-submit="handleSubmit" />
      <ProviderButtons
        v-if="providerSignIn"
        :sign-in="providerSignIn"
        :return-to="returnTo"
      />
      <p class="auth-panel__links">
        <RouterLink
          to="/forgot-password"
          class="auth-panel__link"
        >
          {{ t("auth.login.forgot") }}
        </RouterLink>
        <RouterLink
          to="/register"
          class="auth-panel__link"
        >
          {{ t("auth.login.register") }}
        </RouterLink>
      </p>
      <p class="auth-panel__note">
        {{ t("auth.login.security") }}
      </p>
    </section>
    <section
      v-else
      class="auth-panel"
      aria-labelledby="session-title"
    >
      <h1 id="session-title">
        {{ t("auth.login.already_title") }}
      </h1>
      <p class="auth-panel__intro">
        {{ t("auth.login.already_body") }}
      </p>
      <RouterLink
        to="/"
        class="auth-panel__link"
      >
        {{ t("auth.login.already_action") }}
      </RouterLink>
    </section>
  </AuthLayout>
</template>

<style scoped src="../components/auth-panel.css"></style>
