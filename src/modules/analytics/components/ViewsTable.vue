<script setup lang="ts">
import { useI18n } from "@/i18n/i18n";
import { UiTableFrame } from "@/shared/components/ui";

/** Names on the left, view counts on the right. */
defineProps<{ caption: string; nameLabel: string; rows: readonly { name: string; note?: string; views: number }[] }>();

const { t, formatNumber } = useI18n();
</script>

<template>
  <UiTableFrame>
    <table class="views-table">
      <caption class="sr-only">
        {{ caption }}
      </caption>
      <thead>
        <tr>
          <th scope="col">
            {{ nameLabel }}
          </th>
          <th scope="col">
            {{ t("analytics.views") }}
          </th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="(row, index) in rows"
          :key="index"
        >
          <th scope="row">
            {{ row.name }} <span v-if="row.note">{{ row.note }}</span>
          </th>
          <td>{{ formatNumber(row.views) }}</td>
        </tr>
      </tbody>
    </table>
  </UiTableFrame>
</template>

<style scoped>
.views-table { inline-size: 100%; }
.views-table tbody th { overflow-wrap: anywhere; font-weight: 500; text-transform: none; }
.views-table tbody th span { color: var(--color-text-muted); font-size: var(--text-xs); }
.views-table td, .views-table thead th:last-child { text-align: end; font-variant-numeric: tabular-nums; white-space: nowrap; }
</style>
