<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, watch } from "vue";

import type { UiSheetAction } from "@/shared/components/ui/sheet-action";

/**
 * A sheet that slides up from the bottom of the screen, as on iOS.
 * With `actions` it is an action sheet: a list of choices plus Cancel. With a default slot it shows content.
 * Built on the native <dialog>, so focus is trapped and Escape closes it.
 */
const props = withDefaults(defineProps<{
  open: boolean;
  title?: string;
  message?: string;
  actions?: readonly UiSheetAction[];
  cancelLabel: string;
}>(), { title: "", message: "", actions: () => [] });

const emit = defineEmits<{ close: []; select: [id: string] }>();

const dialog = ref<globalThis.HTMLDialogElement>();

watch(() => props.open, async (open) => {
  await nextTick();
  const element = dialog.value;
  if (!element) return;
  if (open && !element.open) {
    if (typeof element.showModal === "function") element.showModal();
    else element.setAttribute("open", "");
  } else if (!open && element.open) {
    if (typeof element.close === "function") element.close();
    else element.removeAttribute("open");
  }
}, { immediate: true });

onBeforeUnmount(() => { if (dialog.value?.open && typeof dialog.value.close === "function") dialog.value.close(); });

function choose(id: string): void {
  emit("select", id);
  emit("close");
}

/** A tap on the dimmed area outside the panel closes the sheet. */
function onBackdrop(event: globalThis.MouseEvent): void {
  if (event.target === dialog.value) emit("close");
}
</script>

<template>
  <dialog
    ref="dialog"
    class="ui-sheet"
    :aria-label="title || undefined"
    @cancel.prevent="emit('close')"
    @click="onBackdrop"
  >
    <div class="ui-sheet__stack">
      <div
        v-if="actions.length > 0"
        class="ui-sheet__panel"
      >
        <header
          v-if="title || message"
          class="ui-sheet__heading"
        >
          <p
            v-if="title"
            class="ui-sheet__title"
          >
            {{ title }}
          </p>
          <p
            v-if="message"
            class="ui-sheet__message"
          >
            {{ message }}
          </p>
        </header>
        <button
          v-for="action in actions"
          :key="action.id"
          type="button"
          class="ui-sheet__action"
          :class="{ 'ui-sheet__action--destructive': action.destructive }"
          :disabled="action.disabled"
          @click="choose(action.id)"
        >
          {{ action.label }}
        </button>
      </div>
      <div
        v-else
        class="ui-sheet__panel ui-sheet__panel--content"
      >
        <span
          class="ui-sheet__grabber"
          aria-hidden="true"
        />
        <slot />
      </div>
      <button
        type="button"
        class="ui-sheet__action ui-sheet__cancel"
        @click="emit('close')"
      >
        {{ cancelLabel }}
      </button>
    </div>
  </dialog>
</template>

<style scoped>
.ui-sheet {
  width: 100%;
  max-width: 34rem;
  max-height: 100dvh;
  margin: auto auto 0;
  padding: 0 var(--space-2) max(var(--space-2), env(safe-area-inset-bottom));
  border: 0;
  color: var(--color-text);
  background: transparent;
  overflow: visible;
}
.ui-sheet[open] { animation: ui-sheet-in var(--motion-standard) var(--ease-standard); }
.ui-sheet::backdrop { background: var(--color-scrim); }
.ui-sheet__stack { display: grid; gap: var(--space-2); }
.ui-sheet__panel {
  display: grid;
  max-height: calc(100dvh - 6rem);
  overflow-y: auto;
  border-radius: var(--radius-sheet);
  background: var(--color-surface);
  box-shadow: var(--shadow-sheet);
}
.ui-sheet__panel--content { gap: var(--space-4); padding: var(--space-2) var(--space-4) var(--space-5); }
.ui-sheet__grabber {
  justify-self: center;
  width: 2.25rem;
  height: 0.3125rem;
  border-radius: var(--radius-pill);
  background: var(--color-border-strong);
}
.ui-sheet__heading { display: grid; gap: var(--space-1); padding: var(--space-4) var(--space-4) var(--space-3); text-align: center; }
.ui-sheet__title { margin: 0; color: var(--color-text-subtle); font-size: 0.8125rem; font-weight: 600; }
.ui-sheet__message { margin: 0; color: var(--color-text-subtle); font-size: 0.8125rem; }
.ui-sheet__action {
  min-height: 3.5rem;
  padding: var(--space-3) var(--space-4);
  border: 0;
  border-top: 1px solid var(--color-separator);
  color: var(--color-action);
  background: transparent;
  font: inherit;
  font-size: 1.25rem;
  cursor: pointer;
}
.ui-sheet__heading + .ui-sheet__action, .ui-sheet__panel > .ui-sheet__action:first-child { border-top-color: var(--color-separator); }
.ui-sheet__panel > .ui-sheet__action:first-child { border-top: 0; }
.ui-sheet__action:active { background: var(--color-surface-strong); }
.ui-sheet__action:disabled { opacity: 0.4; cursor: default; }
.ui-sheet__action--destructive { color: var(--color-danger); }
.ui-sheet__cancel { border: 0; border-radius: var(--radius-sheet); background: var(--color-surface); font-weight: 600; box-shadow: var(--shadow-sheet); }
@keyframes ui-sheet-in { from { transform: translateY(100%); } to { transform: none; } }
</style>
