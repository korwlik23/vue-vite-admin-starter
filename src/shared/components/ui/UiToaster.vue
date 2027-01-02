<script setup lang="ts">
import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from "@lucide/vue";

import { useI18n } from "@/i18n/i18n";
import UiIconButton from "@/shared/components/ui/UiIconButton.vue";
import { useToast } from "@/shared/composables/useToast";

/** Shows the messages from useToast. Mounted once, in App.vue. */
const { t } = useI18n();
const { toasts, dismiss, pause, resume } = useToast();
const icons = { info: Info, success: CircleCheck, warning: TriangleAlert, danger: CircleAlert } as const;
</script>

<template>
  <Teleport to="body">
    <section
      class="ui-toaster"
      :aria-label="t('ui.notices')"
      aria-live="polite"
      @mouseenter="pause"
      @mouseleave="resume"
      @focusin="pause"
      @focusout="resume"
    >
      <TransitionGroup name="ui-toast">
        <div
          v-for="toast in toasts"
          :key="toast.id"
          :class="['ui-toast', `ui-toast--${toast.variant}`]"
        >
          <component
            :is="icons[toast.variant]"
            class="ui-toast__icon"
            :size="20"
            aria-hidden="true"
          />
          <div class="ui-toast__text">
            <strong>{{ toast.title }}</strong>
            <span v-if="toast.description">{{ toast.description }}</span>
          </div>
          <UiIconButton
            :label="t('ui.dismiss')"
            @click="dismiss(toast.id)"
          >
            <X
              :size="16"
              aria-hidden="true"
            />
          </UiIconButton>
        </div>
      </TransitionGroup>
    </section>
  </Teleport>
</template>

<style scoped>
.ui-toaster { position: fixed; inset-block-end: var(--space-5); inset-inline-end: var(--space-5); z-index: 100; display: grid; width: min(24rem, calc(100vw - 2rem)); gap: var(--space-2); pointer-events: none; }
.ui-toast { display: flex; align-items: flex-start; gap: var(--space-3); padding: var(--space-2) var(--space-2) var(--space-2) var(--space-4); border-radius: var(--radius-lg); color: var(--color-text); background: var(--color-surface); box-shadow: var(--shadow-overlay); pointer-events: auto; }
.ui-toast__icon { flex: none; margin-top: 0.75rem; color: var(--color-info); }
.ui-toast--success .ui-toast__icon { color: var(--color-success); }
.ui-toast--warning .ui-toast__icon { color: var(--color-warning); }
.ui-toast--danger .ui-toast__icon { color: var(--color-danger); }
.ui-toast__text { display: grid; min-width: 0; flex: 1; gap: 2px; padding-block: 0.625rem; font-size: 0.9375rem; }
.ui-toast__text strong { font-weight: 600; }
.ui-toast__text span { color: var(--color-text-muted); font-size: var(--text-sm); }
.ui-toast-enter-active, .ui-toast-leave-active { transition: opacity var(--motion-standard) var(--ease-standard), transform var(--motion-standard) var(--ease-standard); }
.ui-toast-enter-from, .ui-toast-leave-to { opacity: 0; transform: translateY(8px); }
/* Phones: above the tab bar, full width. */
@media (max-width: 63.99rem) { .ui-toaster { inset-inline: var(--space-4); inset-block-end: calc(var(--compact-tabbar-height) + env(safe-area-inset-bottom) + var(--space-3)); width: auto; } }
</style>
