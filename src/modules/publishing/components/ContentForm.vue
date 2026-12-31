<script setup lang="ts">
import { reactive, ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import BlockEditor from "@/modules/publishing/components/BlockEditor.vue";
import ContentMetadataFields from "@/modules/publishing/components/ContentMetadataFields.vue";
import ContentIdentityFields, { type ContentIdentityState } from "@/modules/publishing/components/ContentIdentityFields.vue";
import type { PublishingBlock } from "@/modules/publishing/api/content.client";
import type { ContentMutation } from "@/modules/publishing/schemas/content.schema";
import { parseContentMutation, type ValidationErrors } from "@/modules/publishing/schemas/content.schema";
import UiAlert from "@/shared/components/ui/UiAlert.vue";
import UiButton from "@/shared/components/ui/UiButton.vue";
import UiField from "@/shared/components/ui/UiField.vue";
import UiInput from "@/shared/components/ui/UiInput.vue";

type FormState = ContentIdentityState & {
  blocks: PublishingBlock[];
  seo: { title: string; description: string; canonical_url: string; robots: string };
  geo: { region: string; locality: string };
  aeo: { question: string; answer: string };
  expected_version: number | undefined;
};

const props = withDefaults(defineProps<{
  initial?: Partial<ContentMutation> | undefined;
  mode?: "create" | "edit";
  translation?: boolean;
  disabled?: boolean;
}>(), { initial: undefined, mode: "create", translation: false, disabled: false });

const emit = defineEmits<{
  submit: [value: ContentMutation];
  dirty: [value: boolean];
}>();

const { t } = useI18n();
const state = reactive<FormState>(createState(props.initial));
const errors = ref<ValidationErrors>({});
const changeSummary = ref("");

function createState(initial: Partial<ContentMutation> | undefined): FormState {
  return {
    kind: initial?.kind === "post" ? "post" : "page",
    content_key: initial?.content_key ?? "",
    translation_id: initial?.translation_id ?? "",
    locale: initial?.locale ?? "en",
    slug: initial?.slug ?? "",
    path: initial?.path ?? "/",
    title: initial?.title ?? "",
    excerpt: initial?.excerpt ?? "",
    blocks: initial?.blocks ? [...initial.blocks] : [{ type: "text", data: { text: "Hello" } }],
    seo: {
      title: initial?.seo?.title ?? "",
      description: initial?.seo?.description ?? "",
      canonical_url: initial?.seo?.canonical_url ?? "",
      robots: initial?.seo?.robots ?? "index,follow",
    },
    geo: {
      region: initial?.geo?.region ?? "",
      locality: initial?.geo?.locality ?? "",
    },
    aeo: {
      question: initial?.aeo?.question ?? "",
      answer: initial?.aeo?.answer ?? "",
    },
    expected_version: initial?.expected_version,
  };
}

function markDirty(): void {
  emit("dirty", true);
}

function submit(): void {
  const candidate: ContentMutation = {
    kind: state.kind,
    content_key: state.content_key,
    locale: state.locale,
    slug: state.slug,
    path: state.path,
    title: state.title,
    excerpt: state.excerpt,
    blocks: state.blocks,
    seo: state.seo,
    geo: state.geo,
    aeo: state.aeo,
    ...(state.translation_id.trim() === "" ? {} : { translation_id: state.translation_id }),
    ...(state.expected_version === undefined ? {} : { expected_version: state.expected_version }),
  };
  const result = parseContentMutation(candidate);
  if (!result.success) {
    errors.value = result.errors;
    return;
  }
  if (props.mode === "create" && (!state.content_key.trim() || !state.kind)) {
    errors.value = { content_key: [t("publishing.form.key_required")] };
    return;
  }
  if (props.mode === "edit" && (!state.translation_id || state.expected_version === undefined)) {
    // Edits target the translation and version that were loaded; without them the server would reject the write.
    errors.value = { form: [t("publishing.form.stale")] };
    return;
  }
  errors.value = {};
  const reason = changeSummary.value.trim();
  emit("submit", reason === "" ? result.data : { ...result.data, change_summary: reason });
}

function errorFor(field: string): string | undefined {
  return errors.value[field]?.[0];
}
</script>

<template>
  <form
    class="content-form"
    aria-label="Content form"
    @submit.prevent="submit"
    @input="markDirty"
  >
    <UiAlert
      v-if="Object.keys(errors).length > 0"
      variant="danger"
    >
      {{ errors.form?.[0] ?? t("publishing.form.review_fields") }}
    </UiAlert>
    <ContentIdentityFields
      :model-value="state"
      :mode="mode"
      :fixed="mode === 'edit' || translation"
      :error-for="errorFor"
      @update:model-value="Object.assign(state, $event); markDirty()"
    />
    <BlockEditor
      :model-value="state.blocks"
      :disabled="disabled"
      :errors="errors"
      @update:model-value="state.blocks = $event; markDirty()"
    />
    <ContentMetadataFields
      :seo="state.seo"
      :geo="state.geo"
      :aeo="state.aeo"
      @update:seo="state.seo = $event; markDirty()"
      @update:geo="state.geo = $event; markDirty()"
      @update:aeo="state.aeo = $event; markDirty()"
    />
    <UiField
      id="content-change-summary"
      :label="t('publishing.form.change_summary')"
      :hint="t('publishing.form.change_summary_hint')"
    >
      <UiInput
        id="content-change-summary"
        v-model="changeSummary"
        maxlength="300"
      />
    </UiField>
    <div class="content-form__footer">
      <UiButton
        type="submit"
        :loading="disabled"
        :loading-label="t('common.actions.saving')"
        :disabled="disabled"
      >
        {{ t("publishing.form.save") }}
      </UiButton>
    </div>
  </form>
</template>

<style scoped>
.content-form {
  display: grid;
  gap: var(--space-6);
}

.content-form__footer {
  display: flex;
  justify-content: flex-end;
  padding-top: var(--space-4);
  border-top: 1px solid var(--color-border);
}
</style>
