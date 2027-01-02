<script setup lang="ts">
import { X } from "@lucide/vue";

import { useI18n } from "@/i18n/i18n";

/** A keyword or an active filter. With `removable` it gets a button to take it away. For a state use UiBadge. */
withDefaults(defineProps<{ label: string; removable?: boolean }>(), { removable: false });
defineEmits<{ remove: [] }>();
const { t } = useI18n();
</script>

<template>
  <span
    class="ui-tag"
    :class="{ 'ui-tag--removable': removable }"
  >{{ label }}<button
    v-if="removable"
    type="button"
    :aria-label="t('ui.remove', { name: label })"
    @click="$emit('remove')"
  ><X
    :size="14"
    aria-hidden="true"
  /></button></span>
</template>

<style scoped>
.ui-tag { display: inline-flex; min-height: 2rem; align-items: center; padding-inline: var(--space-3); border: 1px solid var(--color-border-strong); border-radius: var(--radius-sm); background: var(--color-surface); font-size: var(--text-sm); }
.ui-tag--removable { padding-inline-end: 0; }
.ui-tag button { display: grid; width: 2rem; height: 2rem; place-items: center; border: 0; border-radius: var(--radius-sm); color: var(--color-text-subtle); background: transparent; cursor: pointer; }
.ui-tag button:hover { color: var(--color-danger); }
</style>
