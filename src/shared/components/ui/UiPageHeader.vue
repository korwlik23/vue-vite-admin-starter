<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from "vue";

import { usePageTitle } from "@/shared/composables/usePageTitle";

const props = withDefaults(defineProps<{ title: string; description?: string }>(), { description: "" });

/*
 * On phones the h1 is an iOS large title. When it scrolls under the navigation bar,
 * the bar shows the same title in small type (see usePageTitle).
 */
const heading = ref<globalThis.HTMLElement>();
const pageTitle = usePageTitle();
let token: symbol | undefined;
let observer: globalThis.IntersectionObserver | undefined;

onMounted(() => {
  token = pageTitle.claim(props.title);
  if (typeof globalThis.IntersectionObserver !== "function" || !heading.value) return;
  const claimed = token;
  observer = new globalThis.IntersectionObserver(([entry]) => {
    if (entry) pageTitle.setLargeTitleVisible(claimed, entry.isIntersecting);
  }, { rootMargin: "-56px 0px 0px 0px" });
  observer.observe(heading.value);
});

watch(() => props.title, (next) => { if (token) pageTitle.update(token, next); });

onBeforeUnmount(() => {
  observer?.disconnect();
  if (token) pageTitle.release(token);
});
</script>

<template>
  <header class="ui-page-header">
    <div class="ui-page-header__copy">
      <h1 ref="heading">
        {{ title }}
      </h1>
      <p v-if="description">
        {{ description }}
      </p>
    </div>
    <div
      v-if="$slots.actions"
      class="ui-page-header__actions"
    >
      <slot name="actions" />
    </div>
  </header>
</template>

<style scoped>
.ui-page-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-4);
  flex-wrap: wrap;
}
.ui-page-header__copy { display: grid; gap: var(--space-2); }
.ui-page-header h1 { margin: 0; color: var(--color-text); font-size: var(--text-2xl); letter-spacing: -0.015em; line-height: var(--line-tight); }
.ui-page-header p { max-width: var(--content-reading); margin: 0; color: var(--color-text-muted); line-height: var(--line-normal); }
.ui-page-header__actions { display: flex; align-items: center; gap: var(--space-2); flex-wrap: wrap; }

/* iOS large title: 34pt bold, tight tracking; the description reads as a footnote. */
@media (max-width: 63.99rem) {
  .ui-page-header { gap: var(--space-3); }
  .ui-page-header__copy { gap: var(--space-1); }
  .ui-page-header h1 { font-size: 2.125rem; font-weight: 700; letter-spacing: -0.02em; line-height: 1.15; }
  .ui-page-header p { font-size: var(--text-sm); }
}
</style>
