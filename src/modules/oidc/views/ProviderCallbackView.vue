<script setup lang="ts">
import { onMounted, ref } from "vue";
import { RouterLink, useRoute, useRouter } from "vue-router";

import { useI18n } from "@/i18n/i18n";
import AuthLayout from "@/modules/identity/components/AuthLayout.vue";
import type { ProviderSignIn } from "@/modules/oidc/api/sign-in.client";
import { takeReturnPath } from "@/modules/oidc/return-path";
import { safeError } from "@/shared/api/errors";
import LoadingState from "@/shared/components/feedback/LoadingState.vue";

/** The provider sends people back here with a code that works once. */
const props = defineProps<{ signIn: ProviderSignIn }>();

const { t } = useI18n();
const route = useRoute();
const router = useRouter();
const failure = ref("");

onMounted(async () => {
  const { code, state, error } = route.query;
  const providerID = String(route.params.provider);
  // Neither the code nor the state belongs in the history or the address bar.
  await router.replace({ path: route.path, query: {} });
  if (typeof code !== "string" || typeof state !== "string" || error !== undefined) {
    failure.value = error === "access_denied" ? "cancelled" : "invalid";
    return;
  }
  try {
    const result = await props.signIn.complete(providerID, { code, state });
    await router.replace(result.status === "mfa_pending" ? "/mfa" : takeReturnPath());
  } catch (cause) {
    const known: Record<string, string> = { oidc_no_account: "no_account", oidc_provider_unavailable: "unavailable" };
    failure.value = known[safeError(cause).code] ?? "invalid";
  }
});
</script>

<template>
  <AuthLayout>
    <LoadingState
      v-if="!failure"
      :label="t('oidc.callback.working')"
    />
    <section
      v-else
      class="auth-panel"
      aria-labelledby="callback-title"
      role="alert"
    >
      <h1 id="callback-title">
        {{ t("oidc.callback.failed") }}
      </h1>
      <p class="auth-panel__intro">
        {{ t(`oidc.callback.${failure}`) }}
      </p>
      <RouterLink
        to="/login"
        class="auth-panel__link"
      >
        {{ t("oidc.callback.back") }}
      </RouterLink>
    </section>
  </AuthLayout>
</template>

<style scoped src="../../identity/components/auth-panel.css"></style>
