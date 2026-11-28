<script setup lang="ts">
import { useI18n } from "@/i18n/i18n";
import type { MenuItemInput } from "@/modules/navigation/api/menus.client";
import MenuItemFields from "@/modules/navigation/components/MenuItemFields.vue";
import UiButton from "@/shared/components/ui/UiButton.vue";
import UiCheckbox from "@/shared/components/ui/UiCheckbox.vue";

defineOptions({ name: "MenuTreeEditor" });

/** One level of a menu. Nested levels render the same editor, so dropdowns of any depth edit alike. */
const props = withDefaults(defineProps<{
  modelValue: readonly MenuItemInput[];
  disabled?: boolean;
  depth?: number;
}>(), { disabled: false, depth: 0 });

const emit = defineEmits<{
  "update:modelValue": [value: MenuItemInput[]];
}>();

const { t } = useI18n();

function update(index: number, patch: Partial<MenuItemInput>): void {
  emit("update:modelValue", props.modelValue.map((item, itemIndex) => itemIndex === index ? { ...item, ...patch } : item));
}

function remove(index: number): void {
  emit("update:modelValue", props.modelValue.filter((_, itemIndex) => itemIndex !== index));
}

function newItem(position: number): MenuItemInput {
  return { label: "", target: "/", target_kind: "internal_path", position, enabled: true };
}

function add(): void {
  emit("update:modelValue", [...props.modelValue, newItem(props.modelValue.length)]);
}

function addChild(index: number): void {
  const children = props.modelValue[index]?.children ?? [];
  update(index, { children: [...children, newItem(children.length)] });
}

function fieldID(name: string, item: MenuItemInput, index: number): string {
  return `menu-${name}-${props.depth}-${item.id || index}`;
}
</script>

<template>
  <div class="menu-level">
    <ol
      v-if="modelValue.length > 0"
      class="menu-tree"
    >
      <li
        v-for="(item, index) in modelValue"
        :key="item.id || `new-${index}`"
        class="menu-item"
      >
        <p class="menu-item__title">
          {{ item.label || t("menus.editor.untitled") }}
        </p>
        <MenuItemFields
          :item="item"
          :field-id="(name) => fieldID(name, item, index)"
          :disabled="disabled"
          @update="update(index, $event)"
        />
        <div class="menu-item__actions">
          <UiCheckbox
            :model-value="item.enabled"
            :disabled="disabled"
            @update:model-value="update(index, { enabled: $event })"
          >
            {{ t("menus.field.enabled") }}
          </UiCheckbox>
          <span class="menu-item__spacer" />
          <UiButton
            v-if="depth < 2"
            variant="ghost"
            size="sm"
            type="button"
            :disabled="disabled"
            @click="addChild(index)"
          >
            {{ t("menus.editor.add_child") }}
          </UiButton>
          <UiButton
            variant="danger-quiet"
            size="sm"
            type="button"
            :disabled="disabled"
            :aria-label="t('menus.editor.remove_of', { label: item.label || t('menus.editor.untitled') })"
            @click="remove(index)"
          >
            {{ t("common.actions.remove") }}
          </UiButton>
        </div>
        <MenuTreeEditor
          v-if="item.children && item.children.length > 0"
          class="menu-item__children"
          :model-value="item.children"
          :disabled="disabled"
          :depth="depth + 1"
          @update:model-value="update(index, { children: $event })"
        />
      </li>
    </ol>
    <div v-if="depth === 0">
      <UiButton
        variant="secondary"
        size="sm"
        type="button"
        :disabled="disabled"
        @click="add"
      >
        {{ t("menus.editor.add_item") }}
      </UiButton>
    </div>
  </div>
</template>

<style scoped>
.menu-level {
  display: grid;
  gap: var(--space-3);
}

.menu-tree {
  display: grid;
  gap: var(--space-3);
  margin: 0;
  padding: 0;
  list-style: none;
}

.menu-item {
  display: grid;
  gap: var(--space-3);
  padding: var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
}

.menu-item__title {
  margin: 0;
  font-size: var(--text-sm);
  font-weight: 700;
}

.menu-item__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
}

.menu-item__spacer {
  flex: 1;
}

.menu-item__children {
  padding-inline-start: var(--space-4);
  border-inline-start: 2px solid var(--color-action-soft);
}

.menu-item__children .menu-item {
  background: var(--color-surface-subtle);
}
</style>
