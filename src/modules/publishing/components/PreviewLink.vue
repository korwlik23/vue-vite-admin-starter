<script setup lang="ts">
import { useI18n } from "@/i18n/i18n";
import UiAlert from "@/shared/components/ui/UiAlert.vue";

/** A link that opens one saved text on the public site. It works once. */
defineProps<{ href: string }>();
const emit = defineEmits<{ opened: [] }>();

const { t } = useI18n();
</script>

<template>
  <UiAlert variant="info">
    {{ t("publishing.history.preview_ready") }}
    <a
      class="preview-link"
      :href="href"
      target="_blank"
      rel="noopener noreferrer nofollow"
      @click="emit('opened')"
    >{{ t("publishing.history.preview_open") }}</a>
  </UiAlert>
</template>

<style scoped>
.preview-link { color: var(--color-action); font-weight: 600; text-decoration: underline; }
</style>
