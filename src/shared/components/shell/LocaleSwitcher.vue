<script setup lang="ts">
import { useI18n } from "@/i18n/i18n";
import { adminLocales } from "@/i18n/locale-preference";

/** Two-option segmented control; the choice applies at once and is remembered. */
const { t, locale, setLocale } = useI18n();
</script>

<template>
  <div
    class="locale-switcher"
    role="group"
    :aria-label="t('navigation.language')"
  >
    <button
      v-for="option in adminLocales"
      :key="option.code"
      type="button"
      class="locale-switcher__option"
      :lang="option.code"
      :aria-pressed="locale === option.code"
      :title="option.name"
      @click="setLocale(option.code)"
    >
      {{ option.short }}
    </button>
  </div>
</template>

<style scoped>
.locale-switcher {
  display: inline-flex;
  padding: 3px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-surface-subtle);
}

.locale-switcher__option {
  min-width: 2.75rem;
  min-height: 2.25rem;
  border: 0;
  border-radius: var(--radius-xs);
  color: var(--color-text-muted);
  background: transparent;
  font-size: var(--text-xs);
  font-weight: 600;
  cursor: pointer;
}

.locale-switcher__option[aria-pressed="true"] {
  color: var(--color-text);
  background: var(--color-surface);
  box-shadow: var(--shadow-hairline);
}
</style>
