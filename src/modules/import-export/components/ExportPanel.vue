<script setup lang="ts">
import { onMounted, ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import { downloadExport, isWorking, listExports, startExport, type Transfer } from "@/modules/import-export/api/transfers.client";
import { useRefresh } from "@/modules/import-export/use-refresh";
import type { APIClient } from "@/shared/api/client";
import { safeError } from "@/shared/api/errors";
import MutationNotices from "@/shared/components/feedback/MutationNotices.vue";
import { UiButton, UiCard } from "@/shared/components/ui";
import { useMutationState } from "@/shared/composables/useMutationState";

const props = defineProps<{ client: APIClient }>();

const { t, formatDate } = useI18n();
const exports = ref<Transfer[]>([]);
const mutation = useMutationState();
const refresh = useRefresh(load);

onMounted(async () => { if (await load()) refresh(); });

/** Answers whether an export is still being made. */
async function load(): Promise<boolean> {
  try {
    exports.value = await listExports(props.client);
    return exports.value.some(isWorking);
  } catch (cause) {
    mutation.error.value = safeError(cause).message;
    return false;
  }
}

async function start(): Promise<void> {
  const started = await mutation.run("new", () => startExport(props.client), t("import_export.export.started"));
  if (!started) return;
  exports.value = [started, ...exports.value];
  refresh();
}

async function download(transfer: Transfer): Promise<void> {
  const file = await mutation.run(transfer.id, () => downloadExport(props.client, transfer.id), "");
  if (!file) return;
  const link = globalThis.document.createElement("a");
  link.href = globalThis.URL.createObjectURL(file);
  link.download = `export-${transfer.created_at.slice(0, 10)}.json`;
  link.click();
  globalThis.URL.revokeObjectURL(link.href);
}

function stateOf(transfer: Transfer): string {
  return transfer.status === "failed"
    ? t(`import_export.failure.${transfer.failure || "unavailable"}`)
    : t(`import_export.status.${transfer.status}`);
}
</script>

<template>
  <UiCard :title="t('import_export.export.title')">
    <p class="export-text">
      {{ t("import_export.export.body") }}
    </p>
    <MutationNotices
      :notice="mutation.notice.value"
      :error="mutation.error.value"
    />
    <UiButton
      type="button"
      :loading="mutation.busy.value === 'new'"
      :loading-label="t('import_export.export.starting')"
      :disabled="exports.some(isWorking)"
      @click="start"
    >
      {{ t("import_export.export.start") }}
    </UiButton>
    <ul
      v-if="exports.length > 0"
      class="export-list"
    >
      <li
        v-for="transfer in exports"
        :key="transfer.id"
      >
        <span>
          <time :datetime="transfer.created_at">{{ formatDate(transfer.created_at, { dateStyle: "medium", timeStyle: "short" }) }}</time>
          · {{ stateOf(transfer) }}
        </span>
        <UiButton
          v-if="transfer.status === 'done'"
          type="button"
          size="sm"
          variant="secondary"
          :loading="mutation.busy.value === transfer.id"
          :loading-label="t('import_export.export.download')"
          @click="download(transfer)"
        >
          {{ t("import_export.export.download") }}
        </UiButton>
      </li>
    </ul>
  </UiCard>
</template>

<style scoped>
.export-text { margin: 0 0 var(--space-4); color: var(--color-text-muted); }

.export-list {
  display: grid;
  gap: var(--space-2);
  margin: var(--space-4) 0 0;
  padding: 0;
  list-style: none;
}

.export-list li {
  display: flex;
  min-height: var(--control-height-md);
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  font-size: var(--text-sm);
}
</style>
