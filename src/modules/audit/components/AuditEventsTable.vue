<script setup lang="ts">
import { useI18n } from "@/i18n/i18n";
import type { AuditEvent } from "@/modules/audit/api/events.client";
import { auditDataRows } from "@/modules/audit/format/audit-data";
import { UiTableFrame } from "@/shared/components/ui";

defineProps<{ events: AuditEvent[] }>();

const { t, formatDate } = useI18n();
const dateTime: Intl.DateTimeFormatOptions = { dateStyle: "medium", timeStyle: "medium" };
</script>

<template>
  <UiTableFrame stack>
    <table class="audit-table">
      <caption class="sr-only">
        {{ t("audit.caption") }}
      </caption>
      <thead>
        <tr>
          <th scope="col">
            {{ t("audit.field.when") }}
          </th>
          <th scope="col">
            {{ t("audit.field.action") }}
          </th>
          <th scope="col">
            {{ t("audit.field.who") }}
          </th>
          <th scope="col">
            {{ t("audit.field.details") }}
          </th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="event in events"
          :key="event.id"
        >
          <td class="nowrap">
            <time :datetime="event.occurred_at">{{ formatDate(event.occurred_at, dateTime) }}</time>
          </td>
          <td class="mono">
            {{ event.action }}
          </td>
          <td>
            <span
              v-if="event.actor_id"
              class="mono"
            >{{ event.actor_id }}</span>
            <span
              v-else
              class="muted"
            >{{ t(`audit.actor.${event.actor_type}`) }}</span>
          </td>
          <td>
            <dl
              v-if="auditDataRows(event.data).length > 0"
              class="audit-data"
            >
              <template
                v-for="[key, value] in auditDataRows(event.data)"
                :key="key"
              >
                <dt>{{ key }}</dt>
                <dd class="mono">
                  {{ value }}
                </dd>
              </template>
            </dl>
            <span
              v-else
              class="muted"
            >{{ t("audit.details.none") }}</span>
          </td>
        </tr>
      </tbody>
    </table>
  </UiTableFrame>
</template>

<style scoped>
.audit-table td { font-size: var(--text-sm); }
.mono { overflow-wrap: anywhere; }
.nowrap { white-space: nowrap; }
.audit-data {
  display: grid;
  grid-template-columns: max-content minmax(0, 1fr);
  gap: var(--space-1) var(--space-3);
  max-width: 34rem;
  align-items: baseline;
  margin: 0;
}
.audit-data dt { color: var(--color-text-muted); }
.audit-data dd { margin: 0; overflow-wrap: anywhere; }
</style>
