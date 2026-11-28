<script setup lang="ts">
import { ChevronRight, ListTree } from "@lucide/vue";
import { computed } from "vue";
import { RouterLink } from "vue-router";

import { useI18n } from "@/i18n/i18n";
import type { Menu } from "@/modules/navigation/api/menus.client";
import ScreenState from "@/shared/components/feedback/ScreenState.vue";
import UiBadge from "@/shared/components/ui/UiBadge.vue";
import UiEmptyState from "@/shared/components/ui/UiEmptyState.vue";
import UiPage from "@/shared/components/ui/UiPage.vue";
import UiPageHeader from "@/shared/components/ui/UiPageHeader.vue";

/** The site's menus (header, footer, docs…), one per language. */
const props = withDefaults(defineProps<{
  menus?: readonly Menu[];
  locales?: readonly { id: string; code: string; name: string }[];
  loading?: boolean;
  error?: string;
  forbidden?: boolean;
  retry?: (() => void) | undefined;
  navigate?: ((to: string) => unknown) | undefined;
}>(), {
  menus: () => [],
  locales: () => [],
  loading: false,
  error: "",
  forbidden: false,
  retry: undefined,
  navigate: undefined,
});

const { t } = useI18n();
const localeNames = computed(() => new Map(props.locales.map((locale) => [locale.id, `${locale.name} (${locale.code})`])));

function countItems(items: Menu["items"]): number {
  return items.reduce((total, item) => total + 1 + countItems(item.children ?? []), 0);
}
</script>

<template>
  <UiPage>
    <UiPageHeader
      :title="t('menus.list.title')"
      :description="t('menus.list.summary')"
    />
    <ScreenState
      :forbidden="forbidden"
      :loading="loading"
      :error="error"
      :retry="retry"
      :loading-label="t('menus.list.loading')"
    >
      <UiEmptyState
        v-if="menus.length === 0"
        :title="t('menus.list.empty_title')"
        :description="t('menus.list.empty_body')"
      />
      <ul
        v-else
        class="menu-list"
      >
        <li
          v-for="menu in menus"
          :key="menu.id"
        >
          <RouterLink
            :to="`/navigation/menus/${encodeURIComponent(menu.id)}`"
            class="menu-row"
            :aria-label="t('menus.list.edit_of', { name: menu.name })"
          >
            <span
              class="menu-row__icon"
              aria-hidden="true"
            ><ListTree
              :size="18"
              :stroke-width="1.75"
            /></span>
            <span class="menu-row__copy">
              <strong>{{ menu.name }}</strong>
              <span class="muted">
                <span class="mono">{{ menu.key }}</span> · {{ localeNames.get(menu.locale_id) ?? menu.locale_id }} · {{ t("menus.list.item_count", { count: countItems(menu.items) }) }}
              </span>
            </span>
            <UiBadge :variant="menu.enabled ? 'success' : 'neutral'">
              {{ menu.enabled ? t("menus.state.on") : t("menus.state.off") }}
            </UiBadge>
            <ChevronRight
              class="menu-row__arrow"
              :size="16"
              aria-hidden="true"
            />
          </RouterLink>
        </li>
      </ul>
    </ScreenState>
  </UiPage>
</template>

<style scoped>
.menu-list {
  margin: 0;
  padding: 0;
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  list-style: none;
}

.menu-list li + li {
  border-top: 1px solid var(--color-border);
}

.menu-row {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto auto;
  align-items: center;
  gap: var(--space-4);
  padding: var(--space-4) var(--space-5);
  color: var(--color-text);
  text-decoration: none;
}

.menu-row:hover {
  background: var(--color-surface-subtle);
}

.menu-row__icon {
  display: grid;
  width: 2.25rem;
  height: 2.25rem;
  place-items: center;
  border-radius: var(--radius-sm);
  color: var(--color-action);
  background: var(--color-action-soft);
}

.menu-row__copy {
  display: grid;
  gap: var(--space-1);
  min-width: 0;
  font-size: var(--text-sm);
}

.menu-row__copy > span {
  font-size: var(--text-xs);
  overflow-wrap: anywhere;
}

.menu-row__arrow {
  color: var(--color-text-subtle);
}
</style>
