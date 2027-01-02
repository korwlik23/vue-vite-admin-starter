<script setup lang="ts">
import { computed, ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import { confirmImport, getImport, isWorking, reviewImport, type ImportTransfer } from "@/modules/import-export/api/transfers.client";
import ImportReport from "@/modules/import-export/components/ImportReport.vue";
import { useRefresh } from "@/modules/import-export/use-refresh";
import type { APIClient } from "@/shared/api/client";
import { safeError } from "@/shared/api/errors";
import MutationNotices from "@/shared/components/feedback/MutationNotices.vue";
import { UiAlert, UiButton, UiCard, UiField, UiFileInput, UiRadio } from "@/shared/components/ui";
import { useMutationState } from "@/shared/composables/useMutationState";

/** Choose a file, read what it would change, then confirm. Nothing is written before that. */
const props = defineProps<{ client: APIClient }>();

const { t } = useI18n();
const transfer = ref<ImportTransfer>();
const policy = ref("skip");
const mutation = useMutationState();
const refresh = useRefresh(check);
const hasWork = computed(() => (transfer.value?.totals.create ?? 0) + (transfer.value?.totals.conflict ?? 0) > 0);

async function choose(event: globalThis.Event): Promise<void> {
  const input = event.target as globalThis.HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  transfer.value = undefined;
  policy.value = "skip";
  transfer.value = await mutation.run("review", async () => reviewImport(props.client, await file.text()), "");
  input.value = "";
}

async function confirm(): Promise<void> {
  const reviewed = transfer.value;
  if (!reviewed) return;
  const confirmed = await mutation.run("confirm", () => confirmImport(props.client, reviewed.id, policy.value === "overwrite"), "");
  if (!confirmed) return;
  transfer.value = confirmed;
  refresh();
}

async function check(): Promise<boolean> {
  if (!transfer.value) return false;
  try {
    transfer.value = await getImport(props.client, transfer.value.id);
    return isWorking(transfer.value);
  } catch (cause) {
    mutation.error.value = safeError(cause).message;
    return false;
  }
}
</script>

<template>
  <UiCard :title="t('import_export.import.title')">
    <UiField
      id="import-file"
      :label="t('import_export.import.file')"
      :hint="t('import_export.import.hint')"
    >
      <UiFileInput
        id="import-file"
        accept="application/json,.json"
        :disabled="mutation.busy.value !== '' || (transfer !== undefined && isWorking(transfer))"
        @change="choose"
      />
    </UiField>
    <p
      v-if="mutation.busy.value === 'review'"
      role="status"
    >
      {{ t("import_export.import.reviewing") }}
    </p>
    <MutationNotices
      notice=""
      :error="mutation.error.value"
    />
    <div
      v-if="transfer"
      class="import-result"
    >
      <UiAlert
        v-if="transfer.status === 'done'"
        variant="success"
      >
        {{ t("import_export.import.done") }}
      </UiAlert>
      <UiAlert
        v-else-if="transfer.status === 'failed'"
        variant="danger"
      >
        {{ t("import_export.failure.unavailable") }}
      </UiAlert>
      <UiAlert
        v-else
        variant="info"
      >
        {{ t(isWorking(transfer) ? "import_export.import.running" : hasWork ? "import_export.import.check" : "import_export.import.nothing") }}
      </UiAlert>
      <ImportReport :transfer="transfer" />
      <form
        v-if="transfer.status === 'reviewed' && hasWork"
        class="import-choice"
        @submit.prevent="confirm"
      >
        <fieldset v-if="transfer.totals.conflict">
          <legend>{{ t("import_export.import.existing") }}</legend>
          <UiRadio
            v-model="policy"
            name="import-policy"
            value="skip"
          >
            {{ t("import_export.import.skip") }}
          </UiRadio>
          <UiRadio
            v-model="policy"
            name="import-policy"
            value="overwrite"
          >
            {{ t("import_export.import.overwrite") }}
          </UiRadio>
        </fieldset>
        <UiButton
          type="submit"
          :loading="mutation.busy.value === 'confirm'"
          :loading-label="t('import_export.import.confirming')"
        >
          {{ t("import_export.import.confirm") }}
        </UiButton>
      </form>
    </div>
  </UiCard>
</template>

<style scoped>
.import-result { display: grid; gap: var(--space-4); margin-top: var(--space-4); min-width: 0; }
.import-choice { display: grid; justify-items: start; gap: var(--space-4); }
.import-choice fieldset { display: grid; margin: 0; padding: 0; border: 0; }
.import-choice legend { padding: 0; font-weight: 600; }
</style>
