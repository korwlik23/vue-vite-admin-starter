<script setup lang="ts">
import { useI18n } from "@/i18n/i18n";
import type { MenuItemInput } from "@/modules/navigation/api/menus.client";
import UiInput from "@/shared/components/ui/UiInput.vue";
import UiSelect from "@/shared/components/ui/UiSelect.vue";

/** Label, destination and link type of one menu link. */
withDefaults(defineProps<{
  item: MenuItemInput;
  fieldId: (name: string) => string;
  disabled?: boolean;
}>(), { disabled: false });

const emit = defineEmits<{ update: [patch: Partial<MenuItemInput>] }>();

const { t } = useI18n();
</script>

<template>
  <div class="menu-item__fields">
    <label
      class="field"
      :for="fieldId('label')"
    >
      {{ t("menus.field.label") }}
      <UiInput
        :id="fieldId('label')"
        :model-value="item.label"
        :disabled="disabled"
        :aria-label="`${t('menus.field.label')} ${item.label}`.trim()"
        required
        @update:model-value="emit('update', { label: $event })"
      />
    </label>
    <label
      class="field"
      :for="fieldId('target')"
    >
      {{ t("menus.field.target") }}
      <UiInput
        :id="fieldId('target')"
        :model-value="item.target"
        :disabled="disabled"
        :aria-label="`${t('menus.field.target')} ${item.label}`.trim()"
        required
        @update:model-value="emit('update', { target: $event })"
      />
    </label>
    <label
      class="field"
      :for="fieldId('kind')"
    >
      {{ t("menus.field.target_kind") }}
      <UiSelect
        :id="fieldId('kind')"
        :model-value="item.target_kind"
        :disabled="disabled"
        @update:model-value="emit('update', { target_kind: $event as MenuItemInput['target_kind'] })"
      >
        <option value="internal_path">{{ t("menus.kind.internal_path") }}</option>
        <option value="external_url">{{ t("menus.kind.external_url") }}</option>
        <option value="content_key">{{ t("menus.kind.content_key") }}</option>
      </UiSelect>
    </label>
  </div>
</template>

<style scoped>
.menu-item__fields {
  display: grid;
  gap: var(--space-3);
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr));
}
</style>
