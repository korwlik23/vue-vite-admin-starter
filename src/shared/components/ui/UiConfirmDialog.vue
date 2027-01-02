<script setup lang="ts">
import { TriangleAlert } from "@lucide/vue";
import { AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogOverlay, AlertDialogPortal, AlertDialogRoot, AlertDialogTitle } from "reka-ui";

import { useI18n } from "@/i18n/i18n";
import UiButton from "@/shared/components/ui/UiButton.vue";
import "@/shared/components/ui/overlay.css";

/**
 * Asks before something that is hard to undo. Focus starts on Cancel and a click outside does nothing.
 * It stays open while `busy`; the parent closes it once the work is done.
 */
withDefaults(defineProps<{ open: boolean; title: string; description: string; confirmLabel: string; cancelLabel?: string; destructive?: boolean; busy?: boolean }>(), { cancelLabel: "", destructive: false, busy: false });
const emit = defineEmits<{ "update:open": [open: boolean]; confirm: [] }>();
const { t } = useI18n();
</script>

<template>
  <AlertDialogRoot
    :open="open"
    @update:open="(next) => { if (!busy) emit('update:open', next); }"
  >
    <AlertDialogPortal>
      <AlertDialogOverlay class="ui-overlay" />
      <AlertDialogContent class="ui-modal ui-confirm">
        <div class="ui-confirm__body">
          <span
            v-if="destructive"
            class="ui-confirm__icon"
            aria-hidden="true"
          ><TriangleAlert :size="20" /></span>
          <div>
            <AlertDialogTitle class="ui-modal__title">
              {{ title }}
            </AlertDialogTitle>
            <AlertDialogDescription class="ui-modal__description">
              {{ description }}
            </AlertDialogDescription>
          </div>
        </div>
        <footer class="ui-modal__footer">
          <AlertDialogCancel as-child>
            <UiButton
              variant="secondary"
              :disabled="busy"
            >
              {{ cancelLabel || t("ui.cancel") }}
            </UiButton>
          </AlertDialogCancel>
          <UiButton
            :variant="destructive ? 'danger' : 'primary'"
            :loading="busy"
            :loading-label="confirmLabel"
            @click="emit('confirm')"
          >
            {{ confirmLabel }}
          </UiButton>
        </footer>
      </AlertDialogContent>
    </AlertDialogPortal>
  </AlertDialogRoot>
</template>

<style>
.ui-confirm { top: 50%; left: 50%; width: min(calc(100vw - 2rem), 28rem); overflow: hidden; border-radius: var(--radius-xl); transform: translate(-50%, -50%); animation: ui-confirm-in var(--motion-standard) var(--ease-standard); }
.ui-confirm__body { display: flex; gap: var(--space-4); padding: var(--space-6); }
.ui-confirm__icon { display: grid; width: 2.5rem; height: 2.5rem; flex: none; place-items: center; border-radius: var(--radius-pill); color: var(--color-danger); background: var(--color-danger-soft); }
.ui-confirm .ui-modal__footer { border-top: 0; background: var(--color-surface-subtle); }
@keyframes ui-confirm-in { from { opacity: 0; transform: translate(-50%, calc(-50% + 12px)); } }
</style>
