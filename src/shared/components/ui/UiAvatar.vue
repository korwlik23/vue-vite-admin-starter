<script setup lang="ts">
import { computed, ref, watch } from "vue";

/** A person's photo, or their initials when there is none or it fails to load. Hidden from screen readers: show the name beside it. */
const props = withDefaults(defineProps<{ name: string; src?: string; size?: "sm" | "md" | "lg" }>(), { src: "", size: "md" });
const failed = ref(false);
watch(() => props.src, () => { failed.value = false; });
/** Thai names may start with a vowel sign that cannot stand alone, so take the first consonant. */
const initials = computed(() => props.name.trim().split(/\s+/).slice(0, 2).map((word) => word.replace(/^[เแโใไ]/, "").charAt(0)).join("").toUpperCase() || "?");
</script>

<template>
  <span
    :class="['ui-avatar', `ui-avatar--${size}`]"
    aria-hidden="true"
  >
    <img
      v-if="src && !failed"
      :src="src"
      alt=""
      @error="failed = true"
    >
    <template v-else>{{ initials }}</template>
  </span>
</template>

<style scoped>
.ui-avatar { display: inline-grid; width: 2.25rem; height: 2.25rem; flex: none; place-items: center; overflow: hidden; border-radius: var(--radius-pill); color: var(--color-action); background: var(--color-action-soft); font-size: var(--text-sm); font-weight: 600; }
.ui-avatar--sm { width: 1.75rem; height: 1.75rem; font-size: 0.6875rem; }
.ui-avatar--lg { width: 3.25rem; height: 3.25rem; font-size: var(--text-lg); }
.ui-avatar img { width: 100%; height: 100%; object-fit: cover; }
</style>
