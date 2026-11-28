<script setup lang="ts">
import { FileText, Image } from "@lucide/vue";
import { computed } from "vue";

import { useI18n } from "@/i18n/i18n";
import type { Asset } from "@/modules/media/api/assets.client";
import UiButton from "@/shared/components/ui/UiButton.vue";

/** One stored file: name, type, size and dimensions. Storage keys never reach the browser. */
const props = withDefaults(defineProps<{
  asset: Asset;
  disabled?: boolean;
}>(), { disabled: false });

const emit = defineEmits<{
  remove: [value: Asset];
}>();

const { t, formatDate } = useI18n();
const isImage = computed(() => props.asset.mime_type.startsWith("image/"));
const size = computed(() => {
  const bytes = props.asset.byte_size;
  if (bytes < 1024) return t("media.size.bytes", { value: bytes });
  if (bytes < 1024 * 1024) return t("media.size.kb", { value: (bytes / 1024).toFixed(1) });
  return t("media.size.mb", { value: (bytes / 1024 / 1024).toFixed(1) });
});
</script>

<template>
  <li class="asset-row">
    <span
      class="asset-row__icon"
      aria-hidden="true"
    >
      <component
        :is="isImage ? Image : FileText"
        :size="18"
        :stroke-width="1.75"
      />
    </span>
    <div class="asset-row__copy">
      <strong>{{ asset.original_name }}</strong>
      <span class="muted">
        {{ asset.mime_type }} · {{ size }}<template v-if="asset.width && asset.height"> · {{ asset.width }} × {{ asset.height }}</template>
      </span>
    </div>
    <time
      class="asset-row__date muted"
      :datetime="asset.created_at"
    >{{ formatDate(asset.created_at) }}</time>
    <UiButton
      variant="danger-quiet"
      size="sm"
      type="button"
      :aria-label="t('media.delete_of', { name: asset.original_name })"
      :disabled="disabled"
      @click="emit('remove', asset)"
    >
      {{ t("common.actions.delete") }}
    </UiButton>
  </li>
</template>

<style scoped>
.asset-row {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto auto;
  align-items: center;
  gap: var(--space-4);
  padding: var(--space-3) var(--space-5);
  border-bottom: 1px solid var(--color-border);
}

.asset-row:last-child {
  border-bottom: 0;
}

.asset-row__icon {
  display: grid;
  width: 2.25rem;
  height: 2.25rem;
  place-items: center;
  border-radius: var(--radius-sm);
  color: var(--color-action);
  background: var(--color-action-soft);
}

.asset-row__copy {
  display: grid;
  gap: var(--space-1);
  min-width: 0;
  font-size: var(--text-sm);
}

.asset-row__copy strong {
  overflow-wrap: anywhere;
}

.asset-row__copy span,
.asset-row__date {
  font-size: var(--text-xs);
}

@media (max-width: 40rem) {
  .asset-row {
    grid-template-columns: auto minmax(0, 1fr);
  }

  .asset-row__date {
    display: none;
  }

  .asset-row > :last-child {
    grid-column: 2;
    justify-self: start;
  }
}
</style>
