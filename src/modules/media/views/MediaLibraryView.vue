<script setup lang="ts">
import { ref, watch } from "vue";

import { useI18n } from "@/i18n/i18n";
import type { Asset } from "@/modules/media/api/assets.client";
import MediaDetails from "@/modules/media/components/MediaDetails.vue";
import MediaUploader, { type MediaUploadFile } from "@/modules/media/components/MediaUploader.vue";
import MutationNotices from "@/shared/components/feedback/MutationNotices.vue";
import ScreenState from "@/shared/components/feedback/ScreenState.vue";
import UiEmptyState from "@/shared/components/ui/UiEmptyState.vue";
import UiPage from "@/shared/components/ui/UiPage.vue";
import UiPageHeader from "@/shared/components/ui/UiPageHeader.vue";
import { askConfirm } from "@/shared/composables/useConfirm";
import { useMutationState } from "@/shared/composables/useMutationState";

/** Uploaded images and PDFs for use in content. New uploads appear at the top straight away. */
const props = withDefaults(defineProps<{
  assets?: readonly Asset[];
  loading?: boolean;
  error?: string;
  forbidden?: boolean;
  retry?: (() => void) | undefined;
  navigate?: ((to: string) => unknown) | undefined;
  upload: (file: MediaUploadFile) => Promise<Asset>;
  remove: (asset: Asset) => Promise<void>;
}>(), {
  assets: () => [],
  loading: false,
  error: "",
  forbidden: false,
  retry: undefined,
  navigate: undefined,
});

const { t } = useI18n();
const mutation = useMutationState();
const localAssets = ref<Asset[]>([...props.assets]);

watch(() => props.assets, (assets) => {
  localAssets.value = [...assets];
});

async function uploadFile(file: MediaUploadFile): Promise<Asset> {
  mutation.error.value = "";
  const asset = await props.upload(file);
  localAssets.value = [asset, ...localAssets.value];
  mutation.notice.value = t("media.uploaded", { name: asset.original_name });
  return asset;
}

async function removeAsset(asset: Asset): Promise<void> {
  if (!(await askConfirm({
    title: t("media.confirm_delete", { name: asset.original_name }),
    description: t("media.confirm_delete_text", { name: asset.original_name }),
    confirmLabel: t("common.actions.delete"),
    destructive: true,
  }))) return;
  const done = await mutation.run(asset.id, async () => { await props.remove(asset); return true; }, t("media.deleted", { name: asset.original_name }));
  if (done !== undefined) localAssets.value = localAssets.value.filter((item) => item.id !== asset.id);
}
</script>

<template>
  <UiPage>
    <UiPageHeader
      :title="t('media.title')"
      :description="t('media.summary')"
    />
    <MutationNotices
      :notice="mutation.notice.value"
      :error="mutation.error.value"
    />
    <ScreenState
      :forbidden="forbidden"
      :loading="loading"
      :error="error"
      :retry="retry"
      :loading-label="t('media.loading')"
    >
      <MediaUploader
        :upload="uploadFile"
        :disabled="Boolean(mutation.busy.value)"
      />
      <UiEmptyState
        v-if="localAssets.length === 0"
        :title="t('media.empty_title')"
        :description="t('media.empty_body')"
      />
      <ul
        v-else
        class="asset-list"
        :aria-label="t('media.list_label')"
      >
        <MediaDetails
          v-for="asset in localAssets"
          :key="asset.id"
          :asset="asset"
          :disabled="mutation.busy.value === asset.id"
          @remove="removeAsset"
        />
      </ul>
    </ScreenState>
  </UiPage>
</template>

<style scoped>
.asset-list {
  margin: 0;
  padding: 0;
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  list-style: none;
}
</style>
