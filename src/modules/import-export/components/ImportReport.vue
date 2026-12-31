<script setup lang="ts">
import { computed } from "vue";

import { useI18n } from "@/i18n/i18n";
import type { ImportTransfer, ReportItem } from "@/modules/import-export/api/transfers.client";
import { UiBadge, UiTableFrame } from "@/shared/components/ui";

/** What an import will do, or did, with every entry that is not already the same. */
const props = defineProps<{ transfer: ImportTransfer }>();

const shownAtMost = 200;
const { t } = useI18n();
const changes = computed(() => props.transfer.report.filter((item) => item.outcome !== "unchanged"));
const finished = computed(() => props.transfer.status === "done");
const totals = computed(() => (["create", "conflict", "overwritten", "blocked", "unchanged"] as const)
  .map((outcome) => ({ outcome, count: props.transfer.totals[outcome] ?? 0 }))
  .filter((total) => total.count > 0));

function outcomeText(outcome: ReportItem["outcome"]): string {
  return t(`import_export.${finished.value ? "result" : "plan"}.${outcome}`);
}

const variants = { create: "success", unchanged: "neutral", conflict: "warning", overwritten: "info", blocked: "danger" } as const;
</script>

<template>
  <div class="import-report">
    <ul class="import-report__totals">
      <li
        v-for="total in totals"
        :key="total.outcome"
      >
        <UiBadge :variant="variants[total.outcome]">
          {{ outcomeText(total.outcome) }}: {{ total.count }}
        </UiBadge>
      </li>
    </ul>
    <UiTableFrame
      v-if="changes.length > 0"
      stack
    >
      <table>
        <caption class="sr-only">
          {{ t("import_export.import.report") }}
        </caption>
        <thead>
          <tr>
            <th scope="col">
              {{ t("import_export.report.entry") }}
            </th>
            <th scope="col">
              {{ t("import_export.report.section") }}
            </th>
            <th scope="col">
              {{ t("import_export.report.outcome") }}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(item, index) in changes.slice(0, shownAtMost)"
            :key="index"
          >
            <th
              scope="row"
              class="import-report__key"
            >
              {{ item.key || t("import_export.report.unnamed") }}
            </th>
            <td>{{ t(`import_export.section.${item.section}`) }}</td>
            <td>
              {{ outcomeText(item.outcome) }}<template v-if="item.note">
                — {{ t(`import_export.note.${item.note}`) }}
              </template>
            </td>
          </tr>
        </tbody>
      </table>
    </UiTableFrame>
    <p v-if="changes.length > shownAtMost">
      {{ t("import_export.report.more", { count: changes.length - shownAtMost }) }}
    </p>
  </div>
</template>

<style scoped>
.import-report { display: grid; gap: var(--space-4); min-width: 0; }

.import-report__totals {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.import-report__key { overflow-wrap: anywhere; text-transform: none; }
</style>
