<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, provide, ref } from "vue";
import { onBeforeRouteLeave } from "vue-router";

import { useI18n } from "@/i18n/i18n";
import type { PublishingContent } from "@/modules/publishing/api/content.client";
import ContentLanguages from "@/modules/publishing/components/ContentLanguages.vue";
import ContentForm from "@/modules/publishing/components/ContentForm.vue";
import { contentEditPath, contentHistoryPath, type ContentLanguage } from "@/modules/publishing/content-status";
import { libraryImagesKey, type LoadLibraryImages } from "@/modules/publishing/image-library";
import { createPublishingContentSubmitter } from "@/modules/publishing/mutations/content.mutations";
import type { ContentMutation } from "@/modules/publishing/schemas/content.schema";
import { safeError } from "@/shared/api/errors";
import ScreenState from "@/shared/components/feedback/ScreenState.vue";
import UiAlert from "@/shared/components/ui/UiAlert.vue";
import UiBadge from "@/shared/components/ui/UiBadge.vue";
import UiButtonLink from "@/shared/components/ui/UiButtonLink.vue";
import UiCard from "@/shared/components/ui/UiCard.vue";
import UiPage from "@/shared/components/ui/UiPage.vue";
import UiPageHeader from "@/shared/components/ui/UiPageHeader.vue";
import { askConfirm } from "@/shared/composables/useConfirm";

/** Create a page or post, or edit one translation of it. Leaving with unsaved changes asks first. */
const props = withDefaults(defineProps<{
  mode?: "create" | "edit";
  contentID?: string;
  initial?: Partial<ContentMutation> | undefined;
  submit?: ((input: ContentMutation) => Promise<PublishingContent>) | undefined;
  loading?: boolean;
  forbidden?: boolean;
  error?: string;
  retry?: (() => void) | undefined;
  navigate?: ((to: string) => unknown) | undefined;
  images?: LoadLibraryImages | undefined;
  languages?: readonly ContentLanguage[];
  /** Adding a language to existing content: its type and key are fixed. */
  translation?: boolean;
}>(), {
  mode: "create",
  contentID: "",
  initial: undefined,
  submit: undefined,
  loading: false,
  forbidden: false,
  error: "",
  retry: undefined,
  navigate: undefined,
  images: undefined,
  languages: () => [],
  translation: false,
});

const { t } = useI18n();
provide(libraryImagesKey, props.images);
const dirty = ref(false);
const saving = ref(false);
const notice = ref("");
const errorMessage = ref("");
const submitter = props.submit === undefined ? undefined : createPublishingContentSubmitter(props.submit);
const locale = computed(() => props.initial?.locale ?? "en");

type UnloadEvent = { preventDefault: () => void; returnValue?: string };

function beforeUnload(event: UnloadEvent): void {
  if (!dirty.value || saving.value) return;
  event.preventDefault();
  event.returnValue = "";
}

onMounted(() => globalThis.addEventListener("beforeunload", beforeUnload));
onBeforeUnmount(() => globalThis.removeEventListener("beforeunload", beforeUnload));
onBeforeRouteLeave(() => {
  if (!dirty.value || saving.value) return true;
  return askConfirm({
    title: t("publishing.editor.discard"),
    description: t("publishing.editor.discard_text"),
    confirmLabel: t("publishing.editor.discard_action"),
    destructive: true,
  });
});

async function save(input: ContentMutation): Promise<void> {
  if (submitter === undefined) {
    errorMessage.value = t("publishing.editor.not_configured");
    return;
  }
  saving.value = true;
  notice.value = "";
  errorMessage.value = "";
  try {
    const result = await submitter.submit(input);
    dirty.value = false;
    notice.value = t("publishing.editor.saved");
    if (props.mode === "create") void props.navigate?.(contentEditPath(result, input.locale));
    else props.retry?.();
  } catch (error) {
    errorMessage.value = safeError(error).message;
  } finally {
    saving.value = false;
  }
}

function markDirty(value: boolean): void {
  dirty.value = value;
  if (value) notice.value = "";
}
</script>

<template>
  <UiPage class="content-editor">
    <UiPageHeader
      :title="t(mode === 'edit' ? 'publishing.editor.title_edit' : translation ? 'publishing.editor.title_translate' : 'publishing.editor.title_create')"
      :description="t('publishing.editor.summary')"
    >
      <template #actions>
        <UiBadge
          v-if="dirty"
          variant="warning"
        >
          {{ t("publishing.editor.unsaved") }}
        </UiBadge>
        <UiButtonLink
          v-if="mode === 'edit' && contentID"
          :to="contentHistoryPath({ content_id: contentID }, locale)"
          variant="secondary"
          size="sm"
        >
          {{ t("publishing.list.history") }}
        </UiButtonLink>
        <UiButtonLink
          :to="`/publishing/content?locale=${encodeURIComponent(locale)}`"
          variant="ghost"
          size="sm"
        >
          {{ t("publishing.editor.back") }}
        </UiButtonLink>
      </template>
    </UiPageHeader>
    <ScreenState
      :forbidden="forbidden"
      :loading="loading"
      :error="error"
      :retry="retry"
      :loading-label="t('publishing.editor.loading')"
    >
      <UiAlert
        v-if="errorMessage"
        variant="danger"
      >
        {{ errorMessage }}
      </UiAlert>
      <UiAlert
        v-if="notice"
        variant="success"
      >
        {{ notice }}
      </UiAlert>
      <ContentLanguages
        v-if="mode === 'edit' && languages.length > 0"
        :content-i-d="contentID"
        :locale="locale"
        :languages="languages"
      />
      <UiCard>
        <ContentForm
          :initial="initial"
          :mode="mode"
          :translation="translation"
          :disabled="saving"
          @dirty="markDirty"
          @submit="save"
        />
      </UiCard>
    </ScreenState>
  </UiPage>
</template>

<style scoped>
.content-editor {
  max-width: 64rem;
}
</style>
