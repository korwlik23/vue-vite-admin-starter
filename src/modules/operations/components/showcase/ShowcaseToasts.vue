<script setup lang="ts">
import { useI18n } from "@/i18n/i18n";
import { UiButton, UiCard } from "@/shared/components/ui";
import { useToast, type ToastVariant } from "@/shared/composables/useToast";

/** Short messages in the corner. Errors stay until closed. */
const { t } = useI18n();
const toast = useToast();
const variants: readonly ToastVariant[] = ["success", "info", "warning", "danger"];
const show = (variant: ToastVariant) => toast.show({ variant, title: t(`components.toasts.${variant}`), description: t(`components.toasts.${variant}_text`) });
</script>

<template>
  <UiCard
    :title="t('components.toasts.title')"
    :description="t('components.toasts.description')"
  >
    <div class="showcase-row">
      <UiButton
        v-for="variant in variants"
        :key="variant"
        variant="secondary"
        @click="show(variant)"
      >
        {{ t(`components.toasts.${variant}_button`) }}
      </UiButton>
    </div>
  </UiCard>
</template>

<style scoped>
.showcase-row { display: flex; flex-wrap: wrap; gap: var(--space-3); }
</style>
