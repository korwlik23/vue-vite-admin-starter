<script setup lang="ts">
import { ChevronRight } from "@lucide/vue";
import { RouterLink } from "vue-router";

import { useI18n } from "@/i18n/i18n";

/** Where this screen sits. The last item is the current page, so it is text, not a link. */
defineProps<{ items: readonly { label: string; to?: string }[] }>();
const { t } = useI18n();
</script>

<template>
  <nav
    class="ui-breadcrumb"
    :aria-label="t('ui.breadcrumb')"
  >
    <ol>
      <li
        v-for="(item, index) in items"
        :key="index"
      >
        <ChevronRight
          v-if="index > 0"
          class="ui-breadcrumb__separator"
          :size="16"
          aria-hidden="true"
        />
        <RouterLink
          v-if="item.to && index < items.length - 1"
          :to="item.to"
        >
          {{ item.label }}
        </RouterLink>
        <span
          v-else
          :aria-current="index === items.length - 1 ? 'page' : undefined"
        >{{ item.label }}</span>
      </li>
    </ol>
  </nav>
</template>

<style scoped>
.ui-breadcrumb ol { display: flex; flex-wrap: wrap; align-items: center; margin: 0; padding: 0; list-style: none; font-size: var(--text-sm); }
.ui-breadcrumb li { display: inline-flex; align-items: center; }
.ui-breadcrumb a { display: inline-flex; min-width: 2.75rem; min-height: 2.75rem; align-items: center; justify-content: center; padding-inline: var(--space-2); color: var(--color-text-muted); text-decoration: none; }
.ui-breadcrumb a:hover { color: var(--color-action); text-decoration: underline; }
.ui-breadcrumb span { padding-inline: var(--space-2); color: var(--color-text-muted); }
.ui-breadcrumb li:first-child > :first-child { margin-inline-start: calc(var(--space-2) * -1); }
.ui-breadcrumb span[aria-current] { color: var(--color-text); font-weight: 600; }
.ui-breadcrumb__separator { flex: none; color: var(--color-border-strong); }
</style>
