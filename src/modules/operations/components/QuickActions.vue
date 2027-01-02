<script setup lang="ts">
import { ArrowRight, BookText, FileText, ListTree, Settings, Upload, UserPlus } from "@lucide/vue";
import { computed, type Component } from "vue";
import { RouterLink } from "vue-router";

import type { AdminNavigationItem } from "@/app/navigation";
import { useI18n } from "@/i18n/i18n";

/** Dashboard shortcuts. They follow the sidebar's permission filtering: no link to a page you cannot open. */
const props = defineProps<{ navigationItems: readonly AdminNavigationItem[] }>();

const { t } = useI18n();
const catalog: readonly { id: string; icon: Component }[] = [
  { id: "publishing", icon: FileText },
  { id: "media", icon: Upload },
  { id: "users", icon: UserPlus },
  { id: "catalog", icon: BookText },
  { id: "navigation", icon: ListTree },
  { id: "settings", icon: Settings },
];

const actions = computed(() =>
  catalog.flatMap((action) => {
    const item = props.navigationItems.find((candidate) => candidate.id === action.id);
    return item === undefined ? [] : [{ ...action, href: item.href }];
  }),
);
</script>

<template>
  <ul
    v-if="actions.length > 0"
    class="quick-actions"
  >
    <li
      v-for="action in actions"
      :key="action.id"
    >
      <RouterLink
        :to="action.href"
        class="quick-action"
      >
        <span
          class="quick-action__icon"
          aria-hidden="true"
        >
          <component
            :is="action.icon"
            :size="18"
            :stroke-width="1.75"
          />
        </span>
        <span class="quick-action__text">
          <strong>{{ t(`dashboard.quick.${action.id}`) }}</strong>
          <span>{{ t(`dashboard.quick.${action.id}_hint`) }}</span>
        </span>
        <ArrowRight
          class="quick-action__arrow"
          :size="16"
          aria-hidden="true"
        />
      </RouterLink>
    </li>
  </ul>
  <p
    v-else
    class="quick-actions__empty"
  >
    {{ t("dashboard.quick.empty") }}
  </p>
</template>

<style scoped>
.quick-actions {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 17rem), 1fr));
  gap: var(--space-3);
  margin: 0;
  padding: 0;
  list-style: none;
}

.quick-action {
  display: flex;
  height: 100%;
  align-items: flex-start;
  gap: var(--space-3);
  padding: var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  color: var(--color-text);
  background: var(--color-surface);
  box-shadow: var(--shadow-surface);
  text-decoration: none;
}

.quick-action:hover {
  border-color: var(--color-action);
}

.quick-action__icon {
  display: grid;
  width: 2.25rem;
  height: 2.25rem;
  flex: none;
  place-items: center;
  border-radius: var(--radius-sm);
  color: var(--color-action);
  background: var(--color-action-soft);
}

.quick-action__text {
  display: grid;
  flex: 1;
  gap: 2px;
  min-width: 0;
  font-size: 0.9375rem;
}

.quick-action__text strong {
  font-weight: 600;
}

.quick-action__text span {
  color: var(--color-text-muted);
}

.quick-action__arrow {
  flex: none;
  margin-top: var(--space-1);
  color: var(--color-text-subtle);
}

.quick-action:hover .quick-action__arrow {
  color: var(--color-action);
}

.quick-actions__empty {
  margin: 0;
  padding: var(--space-5);
  border: 1px dashed var(--color-border-strong);
  border-radius: var(--radius-md);
  color: var(--color-text-muted);
}
</style>
