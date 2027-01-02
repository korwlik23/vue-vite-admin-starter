<script setup lang="ts">
import { X } from "@lucide/vue";
import { DialogClose, DialogContent, DialogDescription, DialogOverlay, DialogPortal, DialogRoot, DialogTitle } from "reka-ui";

import { useI18n } from "@/i18n/i18n";
import UiIconButton from "@/shared/components/ui/UiIconButton.vue";
import "@/shared/components/ui/overlay.css";

/** A full-height panel from the side, for details or a longer form while the list stays in view. */
withDefaults(defineProps<{ open: boolean; title: string; description?: string }>(), { description: "" });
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
        class="ui-modal ui-drawer"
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
              class="ui-drawer__close"
              :label="t('ui.close')"
            >
              <X
                :size="18"
                aria-hidden="true"
              />
            </UiIconButton>
          </DialogClose>
        </header>
        <div class="ui-modal__body">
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
.ui-drawer { inset-block: 0; inset-inline-end: 0; width: min(100vw, 28rem); padding-bottom: env(safe-area-inset-bottom); animation: ui-drawer-in var(--motion-standard) var(--ease-standard); }
.ui-drawer__close { margin: -0.5rem -0.25rem 0 0; }
@keyframes ui-drawer-in { from { transform: translateX(100%); } }
</style>
