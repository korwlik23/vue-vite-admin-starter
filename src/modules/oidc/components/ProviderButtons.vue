<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import type { OIDCProvider, ProviderSignIn } from "@/modules/oidc/api/sign-in.client";
import { rememberReturnPath } from "@/modules/oidc/return-path";
import UiAlert from "@/shared/components/ui/UiAlert.vue";
import UiButton from "@/shared/components/ui/UiButton.vue";

/** One button per sign-in provider; nothing at all when there is none. */
const props = withDefaults(defineProps<{
  signIn: ProviderSignIn;
  returnTo?: string;
  open?: (url: string) => void;
}>(), { returnTo: "/", open: (url: string) => globalThis.location.assign(url) });

const { t } = useI18n();
const providers = ref<OIDCProvider[]>([]);
const starting = ref("");
const failed = ref(false);

// Going back from the provider can restore this page as it was left, button busy.
const reset = () => { starting.value = ""; };
onBeforeUnmount(() => globalThis.removeEventListener("pageshow", reset));

onMounted(async () => {
  globalThis.addEventListener("pageshow", reset);
  // The password form keeps working, so a failure here only means no buttons.
  providers.value = await props.signIn.providers().catch(() => []);
});

async function start(providerID: string): Promise<void> {
  if (starting.value) return;
  starting.value = providerID;
  failed.value = false;
  try {
    const url = await props.signIn.start(providerID);
    rememberReturnPath(props.returnTo);
    props.open(url);
  } catch {
    failed.value = true;
    starting.value = "";
  }
}
</script>

<template>
  <div
    v-if="providers.length"
    class="provider-buttons"
  >
    <p class="provider-buttons__divider">
      <span>{{ t("oidc.sign_in.or") }}</span>
    </p>
    <UiAlert
      v-if="failed"
      variant="danger"
    >
      {{ t("oidc.sign_in.start_failed") }}
    </UiAlert>
    <UiButton
      v-for="provider in providers"
      :key="provider.id"
      variant="secondary"
      size="lg"
      :loading="starting === provider.id"
      :loading-label="t('oidc.sign_in.opening')"
      :disabled="starting !== ''"
      @click="start(provider.id)"
    >
      {{ t("oidc.sign_in.with", { provider: provider.name }) }}
    </UiButton>
  </div>
</template>

<style scoped>
.provider-buttons {
  display: grid;
  gap: var(--space-3);
  margin-top: var(--space-4);
}

.provider-buttons__divider {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  margin: 0;
  color: var(--color-text-muted);
  font-size: var(--text-sm);
}

.provider-buttons__divider::before,
.provider-buttons__divider::after {
  flex: 1;
  border-top: 1px solid var(--color-border);
  content: "";
}
</style>
