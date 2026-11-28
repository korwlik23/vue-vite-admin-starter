<script setup lang="ts">
import UiInput from "@/shared/components/ui/UiInput.vue";
import UiSelect from "@/shared/components/ui/UiSelect.vue";

export interface LocaleOption {
  id: string;
  code: string;
  name: string;
}

/**
 * Picks a site locale by its ID. People see "Thai (th)", the API gets the ID.
 * Without a locale list (it failed to load) it falls back to a plain ID field so the form still works.
 */
withDefaults(defineProps<{
  modelValue: string;
  locales?: readonly LocaleOption[];
  id?: string;
  disabled?: boolean;
  required?: boolean;
}>(), { locales: () => [], id: "", disabled: false, required: false });

const emit = defineEmits<{ "update:modelValue": [value: string] }>();
</script>

<template>
  <UiSelect
    v-if="locales.length > 0"
    :id="id || undefined"
    :model-value="modelValue"
    :disabled="disabled"
    :required="required"
    @update:model-value="emit('update:modelValue', String($event))"
  >
    <option
      v-if="!modelValue"
      value=""
      disabled
    />
    <option
      v-for="locale in locales"
      :key="locale.id"
      :value="locale.id"
    >
      {{ locale.name }} ({{ locale.code }})
    </option>
  </UiSelect>
  <UiInput
    v-else
    :id="id"
    :model-value="modelValue"
    :disabled="disabled"
    :required="required"
    autocomplete="off"
    @update:model-value="emit('update:modelValue', $event)"
  />
</template>
