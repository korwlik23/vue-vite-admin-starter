<script setup lang="ts">
import { X } from "@lucide/vue";
import { DialogClose, DialogContent, DialogDescription, DialogOverlay, DialogPortal, DialogRoot, DialogTitle } from "reka-ui";

import { useI18n } from "@/i18n/i18n";
import UiIconButton from "@/shared/components/ui/UiIconButton.vue";
import "@/shared/components/ui/overlay.css";

/** A window over the page for a short task. Focus stays inside, Escape closes it. Put the buttons in the footer slot. */
withDefaults(defineProps<{ open: boolean; title: string; description?: string; size?: "sm" | "md" | "lg" }>(), { description: "", size: "md" });
const emit = defineEmits<{ "update:open": [open: boolean] }>();
const { t } = useI18n();
</script>

<template>
  <DialogRoot
    :open="open"
    @update:open="emit('update:open', $event)"
  >
    <DialogPortal>
      <DialogOverlay class="ui-overlay" />
      <DialogContent
        :class="['ui-modal', 'ui-dialog', `ui-dialog--${size}`]"
        v-bind="description ? {} : { 'aria-describedby': undefined }"
      >
        <header class="ui-modal__header">
          <div>
            <DialogTitle class="ui-modal__title">
              {{ title }}
            </DialogTitle>
            <DialogDescription
              v-if="description"
              class="ui-modal__description"
            >
              {{ description }}
            </DialogDescription>
          </div>
          <DialogClose as-child>
            <UiIconButton
              class="ui-modal__close"
              :label="t('ui.close')"
            >
              <X
                :size="18"
                aria-hidden="true"
              />
            </UiIconButton>
          </DialogClose>
        </header>
        <div
          v-if="$slots.default"
          class="ui-modal__body"
        >
          <slot />
        </div>
        <footer
          v-if="$slots.footer"
          class="ui-modal__footer"
        >
          <slot name="footer" />
        </footer>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>

<style>
.ui-modal__close { margin: -0.5rem -0.25rem 0 0; }
.ui-dialog { top: 50%; left: 50%; width: min(calc(100vw - 2rem), 34rem); max-height: calc(100dvh - 3rem); border-radius: var(--radius-xl); transform: translate(-50%, -50%); animation: ui-dialog-in var(--motion-standard) var(--ease-standard); }
.ui-dialog--sm { width: min(calc(100vw - 2rem), 26rem); }
.ui-dialog--lg { width: min(calc(100vw - 2rem), 48rem); }
@keyframes ui-dialog-in { from { opacity: 0; transform: translate(-50%, calc(-50% + 12px)); } }
</style>
