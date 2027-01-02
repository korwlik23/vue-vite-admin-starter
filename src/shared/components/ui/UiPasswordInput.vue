<script setup lang="ts">
import { Eye, EyeOff } from "@lucide/vue";
import { ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import UiInput from "@/shared/components/ui/UiInput.vue";

/** Password field with a button to check what was typed. */
defineOptions({ inheritAttrs: false });
defineProps<{ modelValue: string }>();
const emit = defineEmits<{ "update:modelValue": [value: string] }>();
const { t } = useI18n();
const visible = ref(false);
</script>

<template>
  <div class="ui-password">
    <UiInput
      v-bind="$attrs"
      :type="visible ? 'text' : 'password'"
      :model-value="modelValue"
      @update:model-value="emit('update:modelValue', $event)"
    />
    <button
      type="button"
      :aria-label="visible ? t('ui.hide_password') : t('ui.show_password')"
      :aria-pressed="visible"
      @click="visible = !visible"
    >
      <component
        :is="visible ? EyeOff : Eye"
        :size="18"
        aria-hidden="true"
      />
    </button>
  </div>
</template>

<style scoped>
.ui-password { position: relative; }
.ui-password :deep(.ui-input) { padding-inline-end: 2.75rem; }
.ui-password button { position: absolute; inset-block: 0; inset-inline-end: 0; display: grid; width: 2.75rem; place-items: center; border: 0; border-radius: var(--radius-md); color: var(--color-text-subtle); background: transparent; cursor: pointer; }
.ui-password button:hover { color: var(--color-text); }
</style>
