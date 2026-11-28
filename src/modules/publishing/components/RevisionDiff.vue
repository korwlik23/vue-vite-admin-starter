<script setup lang="ts">
import { useI18n } from "@/i18n/i18n";
import type { PublishingRevision } from "@/modules/publishing/api/revisions.client";

/** Facts about one saved snapshot. Snapshots never change; a rollback adds a new one. */
defineProps<{
  revision: PublishingRevision;
  currentVersion?: number | undefined;
}>();

const { t, formatDate } = useI18n();
</script>

<template>
  <section
    class="revision-detail"
    aria-labelledby="revision-detail-title"
  >
    <h2 id="revision-detail-title">
      {{ t("publishing.history.detail_title") }}
    </h2>
    <dl>
      <div>
        <dt>{{ t("publishing.history.summary") }}</dt>
        <dd>{{ revision.change_summary || t("publishing.history.no_summary") }}</dd>
      </div>
      <div>
        <dt>{{ t("publishing.history.source_version") }}</dt>
        <dd>v{{ revision.source_version }}</dd>
      </div>
      <div v-if="currentVersion !== undefined">
        <dt>{{ t("publishing.history.current_version") }}</dt>
        <dd>v{{ currentVersion }}</dd>
      </div>
      <div>
        <dt>{{ t("publishing.history.created") }}</dt>
        <dd>
          <time :datetime="revision.created_at">{{ formatDate(revision.created_at, { dateStyle: "medium", timeStyle: "short" }) }}</time>
        </dd>
      </div>
      <div>
        <dt>{{ t("publishing.history.hash") }}</dt>
        <dd class="mono">
          {{ revision.snapshot_hash.slice(0, 16) }}…
        </dd>
      </div>
    </dl>
    <p class="field-hint">
      {{ t("publishing.history.immutable") }}
    </p>
  </section>
</template>

<style scoped>
.revision-detail {
  display: grid;
  gap: var(--space-4);
  padding: var(--space-5);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
}

.revision-detail h2 {
  margin: 0;
  font-size: var(--text-md);
}

.revision-detail dl {
  display: grid;
  gap: var(--space-3);
  margin: 0;
}

.revision-detail dt {
  color: var(--color-text-muted);
  font-size: var(--text-xs);
}

.revision-detail dd {
  margin: 0;
  overflow-wrap: anywhere;
  font-size: var(--text-sm);
}
</style>
