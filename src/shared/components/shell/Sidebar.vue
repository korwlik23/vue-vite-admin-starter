<script setup lang="ts">
import { computed } from "vue";
import { RouterLink } from "vue-router";

import { adminNavigationGroups, type AdminNavigationItem } from "@/app/navigation";
import { useI18n } from "@/i18n/i18n";
import { navigationIcons } from "@/shared/components/shell/nav-icons";

const props = defineProps<{
  items: readonly AdminNavigationItem[];
}>();

defineEmits<{ navigate: [] }>();

const { t } = useI18n();

const sections = computed(() =>
  adminNavigationGroups
    .map((group) => ({ group, items: props.items.filter((item) => item.group === group) }))
    .filter((section) => section.items.length > 0),
);
</script>

<template>
  <div class="sidebar">
    <section
      v-for="section in sections"
      :key="section.group"
      class="sidebar__section"
      :aria-labelledby="`sidebar-group-${section.group}`"
    >
      <h2
        :id="`sidebar-group-${section.group}`"
        class="sidebar__heading"
      >
        {{ t(`navigation.group.${section.group}`) }}
      </h2>
      <ul class="sidebar__list">
        <li
          v-for="item in section.items"
          :key="item.id"
        >
          <RouterLink
            v-slot="{ href, navigate, isActive, isExactActive }"
            :to="item.href"
            custom
          >
            <a
              :href="href"
              class="sidebar__link"
              :aria-current="(item.href === '/' ? isExactActive : isActive) ? 'page' : undefined"
              @click="navigate($event); $emit('navigate')"
            >
              <component
                :is="navigationIcons[item.icon]"
                class="sidebar__icon"
                aria-hidden="true"
                :size="18"
                :stroke-width="1.75"
              />
              <span>{{ t(item.labelKey) }}</span>
            </a>
          </RouterLink>
        </li>
      </ul>
    </section>
  </div>
</template>

<style scoped>
.sidebar {
  display: grid;
  gap: var(--space-5);
}

.sidebar__heading {
  margin: 0 0 var(--space-1);
  padding-inline: var(--space-3);
  color: var(--color-text-subtle);
  font-size: var(--text-xs);
  font-weight: 600;
  letter-spacing: 0.04em;
}

.sidebar__list {
  display: grid;
  gap: 2px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.sidebar__link {
  display: flex;
  min-height: var(--control-height-md);
  align-items: center;
  gap: var(--space-3);
  padding-inline: var(--space-3);
  border-radius: var(--radius-sm);
  color: var(--color-text-muted);
  font-size: var(--text-sm);
  font-weight: 500;
  text-decoration: none;
}

.sidebar__link:hover {
  color: var(--color-text);
  background: var(--color-surface-strong);
}

.sidebar__link[aria-current="page"] {
  color: var(--color-text);
  background: var(--color-surface);
  box-shadow: var(--shadow-hairline);
  font-weight: 600;
}

.sidebar__link[aria-current="page"] .sidebar__icon {
  color: var(--color-action);
}

.sidebar__icon {
  flex: none;
}
</style>
