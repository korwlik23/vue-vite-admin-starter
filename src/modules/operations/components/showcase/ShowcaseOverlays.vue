<script setup lang="ts">
import { ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import { UiButton, UiCard, UiConfirmDialog, UiDescriptionList, UiDialog, UiDrawer, UiField, UiInput, UiPopover } from "@/shared/components/ui";
import { useToast } from "@/shared/composables/useToast";

/** Everything that opens over the page: dialog, confirmation, side panel and popover. */
const { t } = useI18n();
const toast = useToast();
const dialog = ref(false);
const confirm = ref(false);
const drawer = ref(false);
const name = ref("");

function save(): void {
  dialog.value = false;
  toast.show({ title: t("components.toasts.success"), variant: "success" });
}

function remove(): void {
  confirm.value = false;
  toast.show({ title: t("components.overlays.deleted"), variant: "success" });
}
</script>

<template>
  <UiCard
    :title="t('components.overlays.title')"
    :description="t('components.overlays.description')"
  >
    <div class="showcase-row">
      <UiButton
        variant="secondary"
        @click="dialog = true"
      >
        {{ t("components.overlays.dialog") }}
      </UiButton>
      <UiButton
        variant="danger-quiet"
        @click="confirm = true"
      >
        {{ t("components.overlays.confirm") }}
      </UiButton>
      <UiButton
        variant="secondary"
        @click="drawer = true"
      >
        {{ t("components.overlays.drawer") }}
      </UiButton>
      <UiPopover :label="t('components.overlays.popover')">
        <template #trigger>
          <UiButton variant="secondary">
            {{ t("components.overlays.popover") }}
          </UiButton>
        </template>
        <template #default="{ close }">
          <div class="showcase-stack">
            <p>{{ t("components.overlays.popover_text") }}</p>
            <UiButton
              size="sm"
              @click="close"
            >
              {{ t("components.overlays.apply") }}
            </UiButton>
          </div>
        </template>
      </UiPopover>
    </div>

    <UiDialog
      v-model:open="dialog"
      :title="t('components.overlays.dialog_title')"
      :description="t('components.overlays.dialog_text')"
    >
      <UiField
        id="showcase-dialog-name"
        :label="t('components.overlays.name')"
      >
        <UiInput
          id="showcase-dialog-name"
          v-model="name"
        />
      </UiField>
      <template #footer>
        <UiButton
          variant="secondary"
          @click="dialog = false"
        >
          {{ t("ui.cancel") }}
        </UiButton>
        <UiButton @click="save">
          {{ t("components.overlays.save") }}
        </UiButton>
      </template>
    </UiDialog>
    <UiConfirmDialog
      v-model:open="confirm"
      destructive
      :title="t('components.overlays.confirm_title')"
      :description="t('components.overlays.confirm_text')"
      :confirm-label="t('components.overlays.confirm_action')"
      @confirm="remove"
    />
    <UiDrawer
      v-model:open="drawer"
      :title="t('components.overlays.drawer_title')"
      :description="t('components.overlays.drawer_text')"
    >
      <UiDescriptionList :items="[{ id: 'name', label: t('components.record.name'), value: 'Somchai Jaidee' }, { id: 'email', label: t('components.record.email'), value: 'somchai@example.com' }]" />
      <template #footer>
        <UiButton
          variant="secondary"
          @click="drawer = false"
        >
          {{ t("ui.close") }}
        </UiButton>
      </template>
    </UiDrawer>
  </UiCard>
</template>

<style scoped>
.showcase-row { display: flex; flex-wrap: wrap; gap: var(--space-3); }
.showcase-stack { display: grid; justify-items: start; gap: var(--space-3); }
.showcase-stack p { margin: 0; color: var(--color-text-muted); font-size: 0.9375rem; }
</style>
