<script setup lang="ts">
import { Check, Copy } from "@lucide/vue";
import { onBeforeUnmount, ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import UiIconButton from "@/shared/components/ui/UiIconButton.vue";

/** Copies a value and confirms it with a tick, which screen readers also hear. */
const props = defineProps<{ value: string }>();
const { t } = useI18n();
const copied = ref(false);
let timer: ReturnType<typeof globalThis.setTimeout> | undefined;

async function copy(): Promise<void> {
  try {
    await globalThis.navigator.clipboard.writeText(props.value);
  } catch {
    // Without clipboard permission nothing was copied, so the tick must not appear.
    return;
  }
  copied.value = true;
  globalThis.clearTimeout(timer);
  timer = globalThis.setTimeout(() => { copied.value = false; }, 2_000);
}

onBeforeUnmount(() => globalThis.clearTimeout(timer));
</script>

<template>
  <span class="ui-copy">
    <UiIconButton
      :label="copied ? t('ui.copied') : t('ui.copy')"
      @click="copy"
    >
      <Check
        v-if="copied"
        class="ui-copy__done"
        :size="18"
        aria-hidden="true"
      />
      <Copy
        v-else
        :size="18"
        :stroke-width="1.75"
        aria-hidden="true"
      />
    </UiIconButton>
    <span
      class="sr-only"
      role="status"
    >{{ copied ? t("ui.copied") : "" }}</span>
  </span>
</template>

<style scoped>
.ui-copy { position: relative; display: inline-flex; }
.ui-copy__done { color: var(--color-success); }
</style>
