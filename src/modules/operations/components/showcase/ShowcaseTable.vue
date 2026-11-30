<script setup lang="ts">
import { useI18n } from "@/i18n/i18n";
import { UiBadge, UiButton, UiCard, UiTableFrame } from "@/shared/components/ui";

type Variant = "success" | "info" | "danger";

/** A table that stacks into cards on a phone (UiTableFrame stack). */
const { t } = useI18n();
const rows: readonly { job: string; state: "done" | "running" | "failed"; variant: Variant; attempts: number; updated: string }[] = [
  { job: "media.cleanup", state: "done", variant: "success", attempts: 1, updated: "09:12" },
  { job: "search.reindex", state: "running", variant: "info", attempts: 2, updated: "09:40" },
  { job: "mail.digest", state: "failed", variant: "danger", attempts: 3, updated: "09:41" },
];
</script>

<template>
  <UiCard
    :title="t('components.tables.title')"
    :description="t('components.tables.description')"
  >
    <UiTableFrame stack>
      <table>
        <caption class="sr-only">
          {{ t("components.tables.caption") }}
        </caption>
        <thead>
          <tr>
            <th scope="col">
              {{ t("components.tables.job") }}
            </th>
            <th scope="col">
              {{ t("components.tables.status") }}
            </th>
            <th scope="col">
              {{ t("components.tables.attempts") }}
            </th>
            <th scope="col">
              {{ t("components.tables.updated") }}
            </th>
            <th scope="col">
              <span class="sr-only">{{ t("components.tables.actions") }}</span>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="row in rows"
            :key="row.job"
          >
            <th scope="row">
              <span class="mono">{{ row.job }}</span>
            </th>
            <td>
              <UiBadge :variant="row.variant">
                {{ t(`components.tables.${row.state}`) }}
              </UiBadge>
            </td>
            <td>{{ row.attempts }}</td>
            <td>{{ row.updated }}</td>
            <td data-stack="actions">
              <UiButton
                v-if="row.state === 'failed'"
                size="sm"
                variant="secondary"
              >
                {{ t("components.tables.retry") }}
              </UiButton>
            </td>
          </tr>
        </tbody>
      </table>
    </UiTableFrame>
  </UiCard>
</template>
