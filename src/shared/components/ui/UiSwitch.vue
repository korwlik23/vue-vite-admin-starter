<script setup lang="ts">
/** An iOS-style on/off switch. It is a native button with role="switch", so it works with keyboard and screen readers. */
const props = withDefaults(defineProps<{ modelValue: boolean; label: string; disabled?: boolean }>(), { disabled: false });
const emit = defineEmits<{ "update:modelValue": [value: boolean] }>();
</script>

<template>
  <button
    type="button"
    role="switch"
    class="ui-switch"
    :aria-checked="props.modelValue"
    :aria-label="props.label"
    :disabled="props.disabled"
    @click="emit('update:modelValue', !props.modelValue)"
  >
    <span
      class="ui-switch__thumb"
      aria-hidden="true"
    />
  </button>
</template>

<style scoped>
.ui-switch {
  position: relative;
  display: inline-block;
  width: 3.1875rem;
  height: 1.9375rem;
  flex: none;
  padding: 0;
  border: 0;
  border-radius: var(--radius-pill);
  background: var(--color-surface-strong);
  cursor: pointer;
  transition: background-color var(--motion-standard) var(--ease-standard);
}
.ui-switch[aria-checked="true"] { background: var(--color-switch-on); }
.ui-switch:disabled { cursor: not-allowed; opacity: 0.45; }
.ui-switch:focus-visible { outline: 3px solid var(--color-focus); outline-offset: 2px; }
.ui-switch__thumb {
  position: absolute;
  top: 2px;
  inset-inline-start: 2px;
  width: 1.6875rem;
  height: 1.6875rem;
  border-radius: var(--radius-circle);
  background: var(--color-switch-thumb);
  box-shadow: var(--shadow-switch-thumb);
  transition: transform var(--motion-standard) var(--ease-standard);
}
.ui-switch[aria-checked="true"] .ui-switch__thumb { transform: translateX(1.25rem); }
:dir(rtl) .ui-switch[aria-checked="true"] .ui-switch__thumb { transform: translateX(-1.25rem); }
</style>
