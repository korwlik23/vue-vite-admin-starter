<script setup lang="ts">
import { computed } from "vue";

import { useI18n } from "@/i18n/i18n";
import type { ContentAudit, RunContentAuditRequest } from "@/modules/discoverability/api/audits.client";
import type { SEODefaults, SEOUpdateRequest } from "@/modules/discoverability/api/settings.client";
import AuditRunner from "@/modules/discoverability/components/AuditRunner.vue";
import ContentAuditPanel from "@/modules/discoverability/components/ContentAuditPanel.vue";
import SeoDefaultsForm from "@/modules/discoverability/components/SeoDefaultsForm.vue";
import SeoTabs from "@/modules/discoverability/components/SeoTabs.vue";
import MutationNotices from "@/shared/components/feedback/MutationNotices.vue";
import ScreenState from "@/shared/components/feedback/ScreenState.vue";
import UiCard from "@/shared/components/ui/UiCard.vue";
import type { LocaleOption } from "@/shared/components/ui/UiLocaleSelect.vue";
import UiPage from "@/shared/components/ui/UiPage.vue";
import UiPageHeader from "@/shared/components/ui/UiPageHeader.vue";
import UiSelect from "@/shared/components/ui/UiSelect.vue";
import { useMutationState } from "@/shared/composables/useMutationState";

/** SEO defaults for one language, plus content audits against the SEO rules. */
const props = withDefaults(defineProps<{
  audits?: readonly ContentAudit[];
  seo?: SEODefaults | undefined;
  locales?: readonly LocaleOption[];
  content?: readonly { content_id: string; title: string; path: string }[];
  loading?: boolean;
  error?: string;
  forbidden?: boolean;
  retry?: (() => void) | undefined;
  navigate?: ((to: string) => unknown) | undefined;
  runAudit: (input?: RunContentAuditRequest) => Promise<ContentAudit>;
  saveSEO: (input: SEOUpdateRequest) => Promise<SEODefaults>;
}>(), {
  audits: () => [],
  seo: undefined,
  locales: () => [],
  content: () => [],
  loading: false,
  error: "",
  forbidden: false,
  retry: undefined,
  navigate: undefined,
});

const { t } = useI18n();
const mutation = useMutationState();
const localeID = computed(() => props.seo?.locale_id ?? props.audits[0]?.locale_id ?? "");
const localeCode = computed(() => props.locales.find((locale) => locale.id === localeID.value)?.code ?? "");
const titles = computed(() => new Map(props.content.map((item) => [item.content_id, item.title])));

async function saveDefaults(input: SEOUpdateRequest): Promise<void> {
  const saved = await mutation.run("seo", () => props.saveSEO(input), t("seo.defaults.saved"));
  if (saved !== undefined) props.retry?.();
}

async function startAudit(contentID: string): Promise<void> {
  if (!localeID.value) {
    mutation.error.value = t("seo.audit.no_locale");
    return;
  }
  const audit = await mutation.run("audit", () => props.runAudit({ content_id: contentID, locale_id: localeID.value }), t("seo.audit.done"));
  if (audit !== undefined) props.retry?.();
}

function showLocale(code: string | number): void {
  void props.navigate?.(`/discoverability?locale=${encodeURIComponent(String(code))}`);
}
</script>

<template>
  <UiPage class="seo-page">
    <UiPageHeader
      :title="t('seo.title')"
      :description="t('seo.summary')"
    />
    <SeoTabs />
    <label
      v-if="locales.length > 1"
      class="field seo-page__locale"
    >
      {{ t("seo.field.locale") }}
      <UiSelect
        :model-value="localeCode"
        name="seo_locale"
        @update:model-value="showLocale"
      >
        <option
          v-for="locale in locales"
          :key="locale.id"
          :value="locale.code"
        >
          {{ locale.name }} ({{ locale.code }})
        </option>
      </UiSelect>
    </label>
    <MutationNotices
      :notice="mutation.notice.value"
      :error="mutation.error.value"
    />
    <ScreenState
      :forbidden="forbidden"
      :loading="loading"
      :error="error"
      :retry="retry"
      :loading-label="t('seo.loading')"
    >
      <UiCard
        :title="t('seo.defaults.title')"
        :description="t('seo.defaults.summary')"
      >
        <SeoDefaultsForm
          :seo="seo"
          :busy="mutation.busy.value === 'seo'"
          @submit="saveDefaults"
        />
      </UiCard>
      <UiCard
        :title="t('seo.audit.title')"
        :description="t('seo.audit.summary')"
      >
        <AuditRunner
          :content="content"
          :initial-content="audits[0]?.content_id ?? ''"
          :busy="mutation.busy.value === 'audit'"
          @run="startAudit"
        />
      </UiCard>
      <section
        class="seo-page__audits"
        aria-labelledby="audit-results-title"
      >
        <h2 id="audit-results-title">
          {{ t("seo.audit.recent") }}
        </h2>
        <p
          v-if="audits.length === 0"
          class="muted"
        >
          {{ t("seo.audit.empty") }}
        </p>
        <div
          v-else
          class="seo-page__audit-list"
        >
          <ContentAuditPanel
            v-for="audit in audits"
            :key="audit.id"
            :audit="audit"
            :title="titles.get(audit.content_id)"
          />
        </div>
      </section>
    </ScreenState>
  </UiPage>
</template>

<style scoped>
.seo-page {
  max-width: 64rem;
}

.seo-page__locale {
  max-width: 16rem;
}

.seo-page__audits {
  display: grid;
  gap: var(--space-3);
}

.seo-page__audits h2 {
  margin: 0;
  color: var(--color-text-muted);
  font-size: var(--text-sm);
}

.seo-page__audits p {
  margin: 0;
}

.seo-page__audit-list {
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
}
</style>
