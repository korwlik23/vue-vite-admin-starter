<script setup lang="ts">
import { useI18n } from "@/i18n/i18n";
import type { ContentAudit } from "@/modules/discoverability/api/audits.client";
import UiBadge from "@/shared/components/ui/UiBadge.vue";

defineOptions({ name: "ContentAuditPanel" });

/** Findings of one audit. Server text is cut to a safe length so a long value cannot flood the page. */
defineProps<{ audit: ContentAudit; title?: string | undefined }>();

const { t, formatDate } = useI18n();

function bounded(value: string): string {
  return value.length > 240 ? `${value.slice(0, 240)}…` : value;
}

function variant(level: string): "success" | "warning" | "danger" | "neutral" {
  if (level === "error") return "danger";
  if (level === "warning") return "warning";
  if (level === "pass" || level === "passed" || level === "ok") return "success";
  return "neutral";
}
</script>

<template>
  <article
    class="audit"
    :data-status="audit.status"
  >
    <header class="audit__header">
      <div>
        <h3>{{ title || audit.content_id }}</h3>
        <p class="muted">
          {{ formatDate(audit.created_at, { dateStyle: "medium", timeStyle: "short" }) }} · v{{ audit.content_version }}
        </p>
      </div>
      <UiBadge :variant="variant(audit.status)">
        {{ t(`seo.audit.status.${audit.status}`) }}
      </UiBadge>
    </header>
    <ul
      v-if="audit.checks.length > 0"
      class="audit__checks"
    >
      <li
        v-for="check in audit.checks"
        :key="`${check.rule_key}-${check.message}`"
      >
        <UiBadge :variant="variant(check.severity)">
          {{ t(`seo.audit.status.${check.severity}`) }}
        </UiBadge>
        <div>
          <p>{{ bounded(check.message) }}</p>
          <p class="mono muted">
            {{ check.rule_key }} · {{ t("seo.audit.observed") }}: {{ bounded(check.observed_value) }}
          </p>
        </div>
      </li>
    </ul>
    <p
      v-else
      class="muted"
    >
      {{ t("seo.audit.no_findings") }}
    </p>
  </article>
</template>

<style scoped>
.audit {
  display: grid;
  gap: var(--space-3);
  padding: var(--space-4) var(--space-5);
  border-bottom: 1px solid var(--color-border);
}

.audit:last-child {
  border-bottom: 0;
}

.audit__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-4);
}

.audit h3 {
  margin: 0;
  font-size: var(--text-sm);
  overflow-wrap: anywhere;
}

.audit p {
  margin: 0;
  font-size: var(--text-sm);
  overflow-wrap: anywhere;
}

.audit__header p {
  font-size: var(--text-xs);
}

.audit__checks {
  display: grid;
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.audit__checks li {
  display: grid;
  grid-template-columns: 5.5rem minmax(0, 1fr);
  align-items: start;
  gap: var(--space-3);
}
</style>
