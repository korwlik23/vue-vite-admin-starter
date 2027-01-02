<script setup lang="ts">
import { computed, ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import type { Redirect, RedirectMutationRequest, RedirectUpdateRequest } from "@/modules/discoverability/api/redirects.client";
import RedirectForm, { type RedirectDraft } from "@/modules/discoverability/components/RedirectForm.vue";
import RedirectRow from "@/modules/discoverability/components/RedirectRow.vue";
import SeoTabs from "@/modules/discoverability/components/SeoTabs.vue";
import MutationNotices from "@/shared/components/feedback/MutationNotices.vue";
import ScreenState from "@/shared/components/feedback/ScreenState.vue";
import UiCard from "@/shared/components/ui/UiCard.vue";
import UiEmptyState from "@/shared/components/ui/UiEmptyState.vue";
import type { LocaleOption } from "@/shared/components/ui/UiLocaleSelect.vue";
import UiPage from "@/shared/components/ui/UiPage.vue";
import UiPageHeader from "@/shared/components/ui/UiPageHeader.vue";
import { askConfirm } from "@/shared/composables/useConfirm";
import { useMutationState } from "@/shared/composables/useMutationState";

/** Old URL → new URL rules. Each save carries the rule's version; the server rejects loops and clashes. */
const props = withDefaults(defineProps<{
  redirects?: readonly Redirect[];
  locales?: readonly LocaleOption[];
  loading?: boolean;
  error?: string;
  forbidden?: boolean;
  retry?: (() => void) | undefined;
  navigate?: ((to: string) => unknown) | undefined;
  create: (input: RedirectMutationRequest) => Promise<Redirect>;
  update: (input: RedirectUpdateRequest & { id: string }) => Promise<Redirect>;
  remove: (input: { id: string; expected_version: number }) => Promise<void>;
}>(), {
  redirects: () => [],
  locales: () => [],
  loading: false,
  error: "",
  forbidden: false,
  retry: undefined,
  navigate: undefined,
});

const { t } = useI18n();
const mutation = useMutationState();
const editingID = ref("");
const localeNames = computed(() => new Map(props.locales.map((locale) => [locale.id, locale.code])));
const blank = computed<RedirectDraft>(() => ({
  source_path: "",
  destination_path: "",
  status_code: 301,
  enabled: true,
  locale_id: props.locales[0]?.id ?? "",
}));

function draftOf(redirect: Redirect): RedirectDraft {
  const { source_path, destination_path, locale_id, status_code, enabled } = redirect;
  return { source_path, destination_path, locale_id, status_code, enabled };
}

async function createRedirect(input: RedirectDraft): Promise<void> {
  const created = await mutation.run("new", () => props.create(input), t("seo.redirects.created"));
  if (created !== undefined) props.retry?.();
}

async function saveRedirect(redirect: Redirect, input: RedirectDraft = draftOf(redirect)): Promise<void> {
  const saved = await mutation.run(redirect.id, () => props.update({ id: redirect.id, ...input, expected_version: redirect.version }), t("seo.redirects.saved", { path: input.source_path }));
  if (saved === undefined) return;
  editingID.value = "";
  props.retry?.();
}

async function deleteRedirect(redirect: Redirect): Promise<void> {
  if (!(await askConfirm({
    title: t("seo.redirects.confirm_delete", { path: redirect.source_path }),
    description: t("seo.redirects.confirm_delete_text", { path: redirect.source_path }),
    confirmLabel: t("common.actions.delete"),
    destructive: true,
  }))) return;
  const done = await mutation.run(redirect.id, async () => {
    await props.remove({ id: redirect.id, expected_version: redirect.version });
    return true;
  }, t("seo.redirects.deleted", { path: redirect.source_path }));
  if (done !== undefined) props.retry?.();
}
</script>

<template>
  <UiPage class="redirects-page">
    <UiPageHeader
      :title="t('seo.redirects.title')"
      :description="t('seo.redirects.summary')"
    />
    <SeoTabs />
    <MutationNotices
      :notice="mutation.notice.value"
      :error="mutation.error.value"
    />
    <ScreenState
      :forbidden="forbidden"
      :loading="loading"
      :error="error"
      :retry="retry"
      :loading-label="t('seo.redirects.loading')"
    >
      <UiCard :title="t('seo.redirects.add')">
        <RedirectForm
          :initial="blank"
          :locales="locales"
          :submit-label="t('seo.redirects.create')"
          :busy="mutation.busy.value === 'new'"
          id-prefix="new-redirect"
          @submit="createRedirect"
        />
      </UiCard>
      <UiEmptyState
        v-if="redirects.length === 0"
        :title="t('seo.redirects.empty_title')"
        :description="t('seo.redirects.empty_body')"
      />
      <ul
        v-else
        class="redirect-list"
      >
        <li
          v-for="redirect in redirects"
          :key="redirect.id"
          class="redirect-row"
        >
          <RedirectForm
            v-if="editingID === redirect.id"
            :initial="draftOf(redirect)"
            :locales="locales"
            :submit-label="t('common.actions.save')"
            :busy="mutation.busy.value === redirect.id"
            :id-prefix="`redirect-${redirect.id}`"
            cancellable
            @submit="saveRedirect(redirect, $event)"
            @cancel="editingID = ''"
          />
          <RedirectRow
            v-else
            :redirect="redirect"
            :locale-code="localeNames.get(redirect.locale_id) ?? ''"
            :disabled="Boolean(mutation.busy.value)"
            @edit="editingID = redirect.id"
            @delete="deleteRedirect(redirect)"
          />
        </li>
      </ul>
    </ScreenState>
  </UiPage>
</template>

<style scoped>
.redirects-page {
  max-width: 64rem;
}

.redirect-list {
  margin: 0;
  padding: 0;
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  list-style: none;
}

.redirect-row {
  padding: var(--space-3) var(--space-5);
  border-bottom: 1px solid var(--color-border);
}

.redirect-row:last-child {
  border-bottom: 0;
}
</style>
