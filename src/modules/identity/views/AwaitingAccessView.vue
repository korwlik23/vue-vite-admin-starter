<script setup lang="ts">
import { ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import AuthLayout from "@/modules/identity/components/AuthLayout.vue";
import UiButton from "@/shared/components/ui/UiButton.vue";

/** Shown to a signed-in account that has no role yet, e.g. right after self sign-up. */
const props = defineProps<{ email?: string | undefined; signOut?: (() => Promise<void>) | undefined }>();

const { t } = useI18n();
const pending = ref(false);

async function leave(): Promise<void> {
  if (pending.value || !props.signOut) return;
  pending.value = true;
  try {
    await props.signOut();
  } finally {
    pending.value = false;
  }
}
</script>

<template>
  <AuthLayout>
    <section
      class="auth-panel"
      aria-labelledby="awaiting-title"
    >
      <h1 id="awaiting-title">
        {{ t("auth.awaiting.title") }}
      </h1>
      <p class="auth-panel__intro">
        {{ email ? t("auth.awaiting.intro_email", { email }) : t("auth.awaiting.intro") }}
      </p>
      <UiButton
        v-if="signOut"
        variant="secondary"
        size="lg"
        :loading="pending"
        :loading-label="t('auth.awaiting.signing_out')"
        @click="leave"
      >
        {{ t("auth.awaiting.sign_out") }}
      </UiButton>
    </section>
  </AuthLayout>
</template>

<style scoped src="../components/auth-panel.css"></style>
