<script setup lang="ts">
import { computed } from "vue";

import { useI18n } from "@/i18n/i18n";
import { adminLocales } from "@/i18n/locale-preference";

/** Dashboard facts about this installation: account, admin language, enabled modules. */
defineProps<{
  account?: { name: string; slug: string } | undefined;
  enabledModules: readonly string[];
}>();

const { t, locale } = useI18n();
const localeName = computed(() => adminLocales.find((item) => item.code === locale.value)?.name ?? locale.value);
</script>

<template>
  <dl class="system-facts">
    <div>
      <dt>{{ t("dashboard.system.account") }}</dt>
      <dd>{{ account?.name || t("dashboard.system.account_none") }}</dd>
    </div>
    <div>
      <dt>{{ t("dashboard.system.language") }}</dt>
      <dd>{{ localeName }}</dd>
    </div>
    <div>
      <dt>{{ t("dashboard.system.modules") }}</dt>
      <dd>{{ enabledModules.length }}</dd>
    </div>
  </dl>
  <ul
    class="module-list"
    :aria-label="t('dashboard.system.modules_list')"
  >
    <li
      v-for="moduleID in enabledModules"
      :key="moduleID"
    >
      <span
        class="module-list__dot"
        aria-hidden="true"
      />{{ moduleID }}
    </li>
  </ul>
</template>

<style scoped>
.system-facts {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr));
  margin: 0;
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
}

.system-facts div {
  display: grid;
  gap: var(--space-1);
  padding: var(--space-4) var(--space-5);
  border-inline-end: 1px solid var(--color-border);
}

.system-facts div:last-child {
  border-inline-end: 0;
}

.system-facts dt {
  color: var(--color-text-muted);
  font-size: var(--text-xs);
}

.system-facts dd {
  margin: 0;
  font-size: var(--text-lg);
  font-weight: 600;
}

.module-list {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.module-list li {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-1) var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-pill);
  color: var(--color-text-muted);
  background: var(--color-surface);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
}

.module-list__dot {
  width: 0.45rem;
  height: 0.45rem;
  border-radius: var(--radius-pill);
  background: var(--color-success);
}
</style>
