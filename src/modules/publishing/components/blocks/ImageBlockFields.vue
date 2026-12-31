<script setup lang="ts">
import { computed, inject, onMounted, ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import type { PublishingBlock } from "@/modules/publishing/api/content.client";
import { withField } from "@/modules/publishing/block-fields";
import { libraryImagesKey, type LibraryImage, type LibraryImagePage, type LoadLibraryImages } from "@/modules/publishing/image-library";
import { safeError } from "@/shared/api/errors";
import UiButton from "@/shared/components/ui/UiButton.vue";
import UiField from "@/shared/components/ui/UiField.vue";
import UiInput from "@/shared/components/ui/UiInput.vue";
import UiSelect from "@/shared/components/ui/UiSelect.vue";

/** One uploaded image with the description that people who cannot see it hear. */
const props = defineProps<{
  block: PublishingBlock;
  idPrefix: string;
  errorFor: (field: string) => string | undefined;
}>();
const emit = defineEmits<{ change: [data: Record<string, unknown>] }>();

const { t } = useI18n();
const loadImages = inject(libraryImagesKey, undefined);
const images = ref<LibraryImage[]>([]);
const more = ref<LoadLibraryImages>();
const loading = ref(false);
const failure = ref("");

const chosen = computed(() => text("asset_id"));
// An image that is deleted or not loaded yet must not silently become another one.
const unlisted = computed(() => chosen.value !== "" && !images.value.some((image) => image.id === chosen.value));

function text(key: string): string {
  return (props.block.data[key] as string | undefined) ?? "";
}

function label(image: LibraryImage): string {
  return image.width && image.height ? `${image.name} (${image.width}×${image.height})` : image.name;
}

async function load(source: LoadLibraryImages | undefined): Promise<void> {
  if (source === undefined) return;
  loading.value = true;
  failure.value = "";
  try {
    const page: LibraryImagePage = await source();
    images.value = [...images.value, ...page.images];
    more.value = page.more;
  } catch (cause) {
    failure.value = t("publishing.blocks.images_failed", { reason: safeError(cause).message });
  } finally {
    loading.value = false;
  }
}

function choose(id: string): void {
  const image = images.value.find((item) => item.id === id);
  const data: Record<string, unknown> = { ...props.block.data, asset_id: id };
  delete data.width;
  delete data.height;
  // The size keeps the page from jumping while the image loads.
  if (image?.width && image.height) Object.assign(data, { width: image.width, height: image.height });
  emit("change", data);
}

onMounted(() => load(loadImages));
</script>

<template>
  <UiField
    :id="`${idPrefix}-image`"
    :label="t('publishing.blocks.field.image')"
    :hint="t('publishing.blocks.image_hint')"
    :error="failure || errorFor('asset_id')"
    required
  >
    <UiSelect
      :id="`${idPrefix}-image`"
      :model-value="chosen"
      :invalid="errorFor('asset_id') !== undefined"
      @update:model-value="choose(String($event))"
    >
      <option
        value=""
        disabled
      >
        {{ loading ? t("publishing.blocks.images_loading") : t("publishing.blocks.choose_image") }}
      </option>
      <option
        v-if="unlisted"
        :value="chosen"
      >
        {{ t("publishing.blocks.current_image", { id: chosen.slice(0, 8) }) }}
      </option>
      <option
        v-for="image in images"
        :key="image.id"
        :value="image.id"
      >
        {{ label(image) }}
      </option>
    </UiSelect>
  </UiField>
  <div v-if="more">
    <UiButton
      variant="secondary"
      size="sm"
      :loading="loading"
      @click="load(more)"
    >
      {{ t("publishing.blocks.more_images") }}
    </UiButton>
  </div>
  <UiField
    :id="`${idPrefix}-alt`"
    :label="t('publishing.blocks.field.alt')"
    :hint="t('publishing.blocks.alt_hint')"
    :error="errorFor('alt')"
    required
  >
    <UiInput
      :id="`${idPrefix}-alt`"
      :model-value="text('alt')"
      :invalid="errorFor('alt') !== undefined"
      @update:model-value="emit('change', withField(block.data, 'alt', $event, true))"
    />
  </UiField>
  <UiField
    :id="`${idPrefix}-caption`"
    :label="t('publishing.blocks.field.caption')"
  >
    <UiInput
      :id="`${idPrefix}-caption`"
      :model-value="text('caption')"
      @update:model-value="emit('change', withField(block.data, 'caption', $event, false))"
    />
  </UiField>
</template>
