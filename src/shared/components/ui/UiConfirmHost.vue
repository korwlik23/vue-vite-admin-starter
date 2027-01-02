<script setup lang="ts">
import UiConfirmDialog from "@/shared/components/ui/UiConfirmDialog.vue";
import { useConfirm } from "@/shared/composables/useConfirm";

/** Shows the question from askConfirm. Mounted once, in App.vue. */
const { request, open, answer } = useConfirm();
</script>

<template>
  <UiConfirmDialog
    v-if="request"
    :open="open"
    :title="request.title"
    :description="request.description"
    :confirm-label="request.confirmLabel"
    :cancel-label="request.cancelLabel ?? ''"
    :destructive="request.destructive ?? false"
    @update:open="(next) => { if (!next) answer(false); }"
    @confirm="answer(true)"
  />
</template>
