<script setup lang="ts">
import { onMounted, ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import { getEffectivePermissions } from "@/modules/authorization/api/permissions.client";
import ExportPanel from "@/modules/import-export/components/ExportPanel.vue";
import ImportPanel from "@/modules/import-export/components/ImportPanel.vue";
import type { APIClient } from "@/shared/api/client";
import { safeError } from "@/shared/api/errors";
import ScreenState from "@/shared/components/feedback/ScreenState.vue";
import { UiPage, UiPageHeader } from "@/shared/components/ui";
import { hasPermission } from "@/shared/permissions/permissions";

const props = defineProps<{ client: APIClient }>();

const { t } = useI18n();
const canImport = ref(false);
const loading = ref(true);
const error = ref("");

onMounted(() => void load());

async function load(): Promise<void> {
  loading.value = true;
  error.value = "";
  try {
    const effective = await getEffectivePermissions(props.client);
    canImport.value = hasPermission(effective.permissions, "import_export.bundles.import.system");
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
      :title="t('import_export.title')"
      :description="t('import_export.summary')"
    />
    <ScreenState
      :loading="loading"
      :error="error"
      :retry="load"
      :loading-label="t('import_export.loading')"
    >
      <ExportPanel :client="props.client" />
      <ImportPanel
        v-if="canImport"
        :client="props.client"
      />
    </ScreenState>
  </UiPage>
</template>
