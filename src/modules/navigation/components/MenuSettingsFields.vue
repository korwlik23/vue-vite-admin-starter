<script setup lang="ts">
import { useI18n } from "@/i18n/i18n";
import UiCard from "@/shared/components/ui/UiCard.vue";
import UiCheckbox from "@/shared/components/ui/UiCheckbox.vue";
import UiInput from "@/shared/components/ui/UiInput.vue";
import UiLocaleSelect, { type LocaleOption } from "@/shared/components/ui/UiLocaleSelect.vue";

/** Name, key, language and visibility of a menu. */
withDefaults(defineProps<{
  name: string;
  menuKey: string;
  localeId: string;
  enabled: boolean;
  locales?: readonly LocaleOption[];
  disabled?: boolean;
}>(), { locales: () => [], disabled: false });

const emit = defineEmits<{
  "update:name": [value: string];
  "update:menuKey": [value: string];
  "update:localeId": [value: string];
  "update:enabled": [value: boolean];
}>();

const { t } = useI18n();
</script>

<template>
  <UiCard :title="t('menus.editor.settings')">
    <div class="field-grid">
      <label class="field">
        {{ t("menus.field.name") }}
        <UiInput
          :model-value="name"
          :disabled="disabled"
          autocomplete="off"
          @update:model-value="emit('update:name', $event)"
        />
      </label>
      <label class="field">
        {{ t("menus.field.key") }}
        <UiInput
          :model-value="menuKey"
          :disabled="disabled"
          autocomplete="off"
          @update:model-value="emit('update:menuKey', $event)"
        />
      </label>
      <label class="field">
        {{ t("menus.field.locale") }}
        <UiLocaleSelect
          :model-value="localeId"
          :locales="locales"
          :disabled="disabled"
          @update:model-value="emit('update:localeId', $event)"
        />
      </label>
      <UiCheckbox
        class="field-grid__end"
        :model-value="enabled"
        :disabled="disabled"
        @update:model-value="emit('update:enabled', $event)"
      >
        {{ t("menus.field.enabled_menu") }}
      </UiCheckbox>
    </div>
  </UiCard>
</template>
