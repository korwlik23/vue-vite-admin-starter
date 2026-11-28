<script setup lang="ts">
import { ArrowRight } from "@lucide/vue";

import { useI18n } from "@/i18n/i18n";
import type { Redirect } from "@/modules/discoverability/api/redirects.client";
import UiBadge from "@/shared/components/ui/UiBadge.vue";
import UiButton from "@/shared/components/ui/UiButton.vue";

/** One redirect rule at a glance: from → to, type, language and whether it is active. */
withDefaults(defineProps<{
  redirect: Redirect;
  localeCode?: string;
  disabled?: boolean;
}>(), { localeCode: "", disabled: false });

const emit = defineEmits<{ edit: []; delete: [] }>();

const { t } = useI18n();
</script>

<template>
  <div
    class="redirect-row__summary"
  >
    <span class="redirect-row__paths mono">
      {{ redirect.source_path }}
      <ArrowRight
        :size="14"
        aria-hidden="true"
      />
      {{ redirect.destination_path }}
    </span>
    <span class="redirect-row__meta">
      <UiBadge>{{ redirect.status_code }}</UiBadge>
      <span class="muted mono">{{ localeCode }}</span>
      <UiBadge :variant="redirect.enabled ? 'success' : 'neutral'">
        {{ redirect.enabled ? t("seo.redirects.on") : t("seo.redirects.off") }}
      </UiBadge>
    </span>
    <span class="redirect-row__actions">
      <UiButton
        variant="ghost"
        size="sm"
        type="button"
        :aria-label="t('seo.redirects.edit_of', { path: redirect.source_path })"
        @click="emit('edit')"
      >
        {{ t("common.actions.edit") }}
      </UiButton>
      <UiButton
        variant="danger-quiet"
        size="sm"
        type="button"
        :disabled="disabled"
        :aria-label="t('seo.redirects.delete_of', { path: redirect.source_path })"
        @click="emit('delete')"
      >
        {{ t("common.actions.delete") }}
      </UiButton>
    </span>
  </div>
</template>

<style scoped>
.redirect-row__summary {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto auto;
  align-items: center;
  gap: var(--space-4);
}

.redirect-row__paths {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--text-sm);
  overflow-wrap: anywhere;
}

.redirect-row__meta,
.redirect-row__actions {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

@media (max-width: 48rem) {
  .redirect-row__summary {
    grid-template-columns: 1fr;
  }
}
</style>
