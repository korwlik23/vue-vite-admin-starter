<script setup lang="ts">
import { onMounted, ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import { getEffectivePermissions } from "@/modules/authorization/api/permissions.client";
import { listLocales, type Locale } from "@/modules/localization/api/locales.client";
import ContentSearch from "@/modules/search/components/ContentSearch.vue";
import SearchIndexPanel from "@/modules/search/components/SearchIndexPanel.vue";
import type { APIClient } from "@/shared/api/client";
import { safeError } from "@/shared/api/errors";
import ScreenState from "@/shared/components/feedback/ScreenState.vue";
import { UiPage, UiPageHeader } from "@/shared/components/ui";
import { hasPermission } from "@/shared/permissions/permissions";

const props = defineProps<{ client: APIClient }>();

const { t } = useI18n();
const locales = ref<Locale[]>([]);
const permissions = ref<readonly string[]>([]);
const loading = ref(true);
const error = ref("");

onMounted(() => void load());

async function load(): Promise<void> {
  loading.value = true;
  error.value = "";
  try {
    const [list, effective] = await Promise.all([listLocales(props.client), getEffectivePermissions(props.client)]);
    locales.value = list.items.filter((locale) => locale.enabled);
    permissions.value = effective.permissions;
  } catch (cause) {
    error.value = safeError(cause).message;
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <UiPage>
    <UiPageHeader
      :title="t('search.title')"
      :description="t('search.summary')"
    />
    <ScreenState
      :loading="loading"
      :error="error"
      :retry="load"
      :loading-label="t('search.loading')"
    >
      <ContentSearch
        :client="props.client"
        :locales="locales"
      />
      <SearchIndexPanel
        v-if="hasPermission(permissions, 'search.index.read.system')"
        :client="props.client"
        :can-manage="hasPermission(permissions, 'search.index.manage.system')"
      />
    </ScreenState>
  </UiPage>
</template>
