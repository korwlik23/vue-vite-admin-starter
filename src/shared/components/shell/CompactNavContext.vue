<script setup lang="ts">
import { ChevronLeft } from "@lucide/vue";
import { RouterLink } from "vue-router";

import { useI18n } from "@/i18n/i18n";
import { usePageTitle } from "@/shared/composables/usePageTitle";

/**
 * The left and centre of the iOS navigation bar on phones and tablets:
 * a "‹ Section" back link, and the page title once the large title has scrolled away.
 */
defineProps<{ backHref?: string | undefined; backLabel?: string | undefined }>();

const { t } = useI18n();
const { title, largeTitleVisible } = usePageTitle();
</script>

<template>
  <div class="compact-nav">
    <RouterLink
      v-if="backHref && backLabel"
      :to="backHref"
      class="compact-nav__back"
      :aria-label="t('navigation.back_to', { group: backLabel })"
    >
      <ChevronLeft
        :size="26"
        :stroke-width="2.4"
        aria-hidden="true"
      />
      <span>{{ backLabel }}</span>
    </RouterLink>
    <p
      class="compact-nav__title"
      :data-visible="!largeTitleVisible && title !== ''"
      aria-hidden="true"
    >
      {{ title }}
    </p>
  </div>
</template>

<style scoped>
.compact-nav { display: none; }

@media (max-width: 63.99rem) {
  .compact-nav {
    position: relative;
    display: flex;
    min-width: 0;
    min-height: 2.75rem;
    align-items: center;
  }
  .compact-nav__back {
    position: relative;
    z-index: 1;
    display: inline-flex;
    max-width: 40%;
    align-items: center;
    margin-inline-start: -0.5rem;
    color: var(--color-action);
    font-size: 1.0625rem;
    text-decoration: none;
  }
  .compact-nav__back span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .compact-nav__title {
    position: absolute;
    inset-inline: 22%;
    margin: 0;
    overflow: hidden;
    color: var(--color-text);
    font-size: 1.0625rem;
    font-weight: 600;
    text-align: center;
    text-overflow: ellipsis;
    white-space: nowrap;
    opacity: 0;
    transition: opacity var(--motion-fast) var(--ease-standard);
  }
  .compact-nav__title[data-visible="true"] { opacity: 1; }
}
</style>
