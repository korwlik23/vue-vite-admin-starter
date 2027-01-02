<script setup lang="ts" generic="T extends string">
import { TabsContent, TabsList, TabsRoot, TabsTrigger } from "reka-ui";

/** Switches panels inside one screen. For links between screens use UiSubnav. Each panel is a slot named after its value. */
defineProps<{ modelValue: T; items: readonly { value: T; label: string; count?: number }[]; label: string }>();
const emit = defineEmits<{ "update:modelValue": [value: T] }>();
</script>

<template>
  <TabsRoot
    class="ui-tabs"
    :model-value="modelValue"
    @update:model-value="emit('update:modelValue', $event as T)"
  >
    <TabsList
      class="ui-tabs__list"
      :aria-label="label"
    >
      <TabsTrigger
        v-for="item in items"
        :key="item.value"
        class="ui-tabs__tab"
        :value="item.value"
      >
        {{ item.label }}<span
          v-if="item.count !== undefined"
          class="ui-tabs__count"
        >{{ item.count }}</span>
      </TabsTrigger>
    </TabsList>
    <TabsContent
      v-for="item in items"
      :key="item.value"
      class="ui-tabs__panel"
      :value="item.value"
    >
      <slot :name="item.value" />
    </TabsContent>
  </TabsRoot>
</template>

<style scoped>
.ui-tabs { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-5); }
.ui-tabs :deep(.ui-tabs__list) { display: flex; gap: var(--space-1); overflow-x: auto; border-bottom: 1px solid var(--color-border); scrollbar-width: none; }
.ui-tabs :deep(.ui-tabs__tab) { display: inline-flex; min-height: 2.75rem; flex: none; align-items: center; gap: var(--space-2); padding: 0 var(--space-3); border: 0; border-bottom: 2px solid transparent; color: var(--color-text-muted); background: transparent; font-size: 0.9375rem; font-weight: 600; cursor: pointer; }
.ui-tabs :deep(.ui-tabs__tab:hover) { color: var(--color-text); }
.ui-tabs :deep(.ui-tabs__tab:focus-visible) { outline-offset: -3px; }
.ui-tabs :deep(.ui-tabs__tab[data-state="active"]) { border-bottom-color: var(--color-action); color: var(--color-action); }
.ui-tabs__count { min-width: 1.375rem; padding-inline: 0.375rem; border-radius: var(--radius-pill); color: var(--color-text-muted); background: var(--color-surface-strong); font-size: 0.75rem; line-height: 1.375rem; text-align: center; }
.ui-tabs :deep(.ui-tabs__panel:focus-visible) { outline-offset: 4px; }
</style>
