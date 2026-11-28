<script setup lang="ts">
import { onMounted, ref } from "vue";
import { RouterLink } from "vue-router";

import { useI18n } from "@/i18n/i18n";
import AuthLayout from "@/modules/identity/components/AuthLayout.vue";
import MfaChallengeForm from "@/modules/identity/components/MfaChallengeForm.vue";

type Method = "totp" | "recovery_code";

const props = defineProps<{
  pending: boolean;
  methods: Method[];
  refreshCSRF: () => Promise<string>;
  submit: (input: { method: Method; code: string }) => Promise<unknown> | unknown;
  verified?: () => Promise<unknown> | unknown;
}>();

const { t } = useI18n();
const setupError = ref(false);
const emit = defineEmits<{
  verified: [];
}>();

onMounted(async () => {
  if (!props.pending) {
    return;
  }
  try {
    await props.refreshCSRF();
  } catch {
    setupError.value = true;
  }
});

async function handleSubmit(input: { method: Method; code: string }): Promise<void> {
  await props.submit(input);
  emit("verified");
  await props.verified?.();
}
</script>

<template>
  <AuthLayout>
    <section
      v-if="pending"
      class="auth-panel"
      aria-labelledby="challenge-title"
    >
      <p class="auth-panel__eyebrow">
        {{ t("auth.mfa.eyebrow") }}
      </p>
      <h1 id="challenge-title">
        {{ t("auth.mfa.title") }}
      </h1>
      <p class="auth-panel__intro">
        {{ t("auth.mfa.intro") }}
      </p>
      <p
        v-if="setupError"
        role="alert"
      >
        {{ t("auth.mfa.setup_error") }}
      </p>
      <MfaChallengeForm
        v-else
        :methods="methods"
        :on-submit="handleSubmit"
      />
    </section>
    <section
      v-else
      class="auth-panel"
      aria-labelledby="challenge-expired-title"
    >
      <h1 id="challenge-expired-title">
        {{ t("auth.mfa.expired_title") }}
      </h1>
      <p class="auth-panel__intro">
        {{ t("auth.mfa.expired_body") }}
      </p>
      <RouterLink
        to="/login"
        class="auth-panel__link"
      >
        {{ t("auth.mfa.back") }}
      </RouterLink>
    </section>
  </AuthLayout>
</template>

<style scoped src="../components/auth-panel.css"></style>
